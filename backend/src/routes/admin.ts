import { Router } from "express";
import bcrypt from "bcryptjs";
import { pool } from "../config/db";
import { requireAdmin, requireAuth } from "../middleware/auth";
import { AuthRequest } from "../types/auth";

export const adminRouter = Router();
adminRouter.use(requireAuth, requireAdmin);

// Chart data: the last 7 days, the last four 7-day periods, and the last 6 months.
// "total" values are running totals at the end of each period; "new" values were added during it.
// Pregnancies have no end date, so past totals only include those that are still active today.
const activityQuery = `
    WITH periods AS (
      SELECT 'week' AS range, d AS starts, d + INTERVAL '1 day' AS ends, TO_CHAR(d, 'Dy') AS label
      FROM generate_series(date_trunc('day', NOW()) - INTERVAL '6 days', date_trunc('day', NOW()), INTERVAL '1 day') d
      UNION ALL
      SELECT 'month', d, d + INTERVAL '7 days', TO_CHAR(d, 'DD Mon')
      FROM generate_series(date_trunc('day', NOW()) - INTERVAL '27 days', date_trunc('day', NOW()) - INTERVAL '6 days', INTERVAL '7 days') d
      UNION ALL
      SELECT 'halfYear', d, d + INTERVAL '1 month', TO_CHAR(d, 'Mon')
      FROM generate_series(date_trunc('month', NOW()) - INTERVAL '5 months', date_trunc('month', NOW()), INTERVAL '1 month') d
    ), members AS (
      SELECT u.created_at, MIN(p.created_at) AS tracking_since
      FROM users u LEFT JOIN pregnancies p ON p.user_id = u.id WHERE u.role <> 'admin' GROUP BY u.id
    ), active AS (
      SELECT p.created_at FROM pregnancies p JOIN users u ON u.id = p.user_id WHERE p.is_active = TRUE AND u.role <> 'admin'
    )
    SELECT range, label,
      (SELECT COUNT(*)::int FROM members WHERE created_at < ends) AS "totalMembers",
      (SELECT COUNT(*)::int FROM members WHERE tracking_since < ends) AS "totalTracking",
      (SELECT COUNT(*)::int FROM active WHERE created_at < ends) AS "totalActive",
      (SELECT COUNT(*)::int FROM members WHERE created_at >= starts AND created_at < ends) AS "newMembers",
      (SELECT COUNT(*)::int FROM members WHERE tracking_since >= starts AND tracking_since < ends) AS "newTracking",
      (SELECT COUNT(*)::int FROM active WHERE created_at >= starts AND created_at < ends) AS "newActive"
    FROM periods ORDER BY range, starts`;

adminRouter.get("/overview", async (_req, res) => {
    try {
        const { rows } = await pool.query(`
            SELECT COUNT(DISTINCT u.id)::int AS "totalUsers",
              COUNT(DISTINCT p.user_id)::int AS "usersTracking",
              COUNT(p.id) FILTER (WHERE p.is_active = TRUE)::int AS "activePregnancies",
              COUNT(DISTINCT u.id) FILTER (WHERE u.created_at >= NOW() - INTERVAL '7 days')::int AS "newUsersThisWeek"
            FROM users u LEFT JOIN pregnancies p ON p.user_id = u.id WHERE u.role <> 'admin'
        `);
        const users = await pool.query(`
            SELECT u.id, u.full_name AS "fullName", u.phone, u.preferred_language AS "preferredLanguage",
              u.created_at AS "createdAt", u.updated_at AS "updatedAt", COUNT(p.id)::int AS "pregnancyCount",
              BOOL_OR(p.is_active) AS "hasActivePregnancy",
              GREATEST(u.updated_at, COALESCE(MAX(p.updated_at), u.updated_at)) AS "lastActivityAt"
            FROM users u LEFT JOIN pregnancies p ON p.user_id = u.id WHERE u.role <> 'admin'
            GROUP BY u.id ORDER BY "lastActivityAt" DESC
        `);
        const activity = await pool.query(activityQuery);
        res.json({ stats: rows[0], users: users.rows, activity: activity.rows });
    } catch {
        res.status(500).json({ error: "Unable to load admin activity" });
    }
});

adminRouter.post("/health-workers", async (req, res) => {
    const { fullName, phone, password, username } = req.body ?? {};
    if (typeof fullName !== "string" || fullName.trim().length < 2 ||
        typeof phone !== "string" || phone.trim().length < 3 ||
        typeof password !== "string" || password.length < 8) {
        res.status(400).json({ error: "fullName, phone, and a password of at least 8 characters are required" });
        return;
    }

    try {
        const passwordHash = await bcrypt.hash(password, 12);
        const { rows } = await pool.query(
            `INSERT INTO users (full_name, phone, username, preferred_language, password_hash, role)
             VALUES ($1, $2, $3, 'en', $4, 'health_worker')
             RETURNING id, full_name AS "fullName", phone, username, role`,
            [fullName.trim(), phone.trim(), typeof username === "string" && username.trim() ? username.trim() : null, passwordHash]
        );
        res.status(201).json({ user: rows[0] });
    } catch (error: unknown) {
        if ((error as { code?: string }).code === "23505") {
            res.status(409).json({ error: "A user with this phone or username already exists" });
            return;
        }
        res.status(500).json({ error: "Unable to create health worker" });
    }
});

adminRouter.get("/assignment-options", async (_req, res) => {
    try {
        const [workers, mothers] = await Promise.all([
            pool.query(`SELECT id, full_name AS "fullName" FROM users WHERE role = 'health_worker' ORDER BY full_name`),
            pool.query(`SELECT u.id, u.full_name AS "fullName", u.phone, mhw.health_worker_id AS "healthWorkerId", hw.full_name AS "healthWorkerName"
                        FROM users u LEFT JOIN mother_health_workers mhw ON mhw.mother_id = u.id
                        LEFT JOIN users hw ON hw.id = mhw.health_worker_id
                        WHERE u.role = 'user' ORDER BY u.full_name`),
        ]);
        res.json({ workers: workers.rows, mothers: mothers.rows });
    } catch {
        res.status(500).json({ error: "Unable to load assignment options" });
    }
});

adminRouter.put("/assignments/:motherId", async (req: AuthRequest, res) => {
    const { healthWorkerId } = req.body ?? {};
    if (typeof healthWorkerId !== "string" || !healthWorkerId) {
        res.status(400).json({ error: "healthWorkerId is required" });
        return;
    }
    try {
        const { rows } = await pool.query(
            `INSERT INTO mother_health_workers (mother_id, health_worker_id, assigned_by)
             SELECT $1, worker.id, $3 FROM users worker
             WHERE worker.id = $2 AND worker.role = 'health_worker'
             ON CONFLICT (mother_id) DO UPDATE SET health_worker_id = EXCLUDED.health_worker_id,
               assigned_at = NOW(), assigned_by = EXCLUDED.assigned_by
             RETURNING mother_id AS "motherId", health_worker_id AS "healthWorkerId"`,
            [req.params.motherId, healthWorkerId, req.user?.id]
        );
        if (!rows[0]) {
            res.status(400).json({ error: "Mother or health worker not found" });
            return;
        }
        res.json({ assignment: rows[0] });
    } catch {
        res.status(400).json({ error: "Unable to assign mother" });
    }
});