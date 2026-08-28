import { Router } from "express";
import bcrypt from "bcryptjs";
import { pool } from "../config/db";
import { requireAdmin, requireAuth } from "../middleware/auth";

export const adminRouter = Router();
adminRouter.use(requireAuth, requireAdmin);

adminRouter.get("/overview", async (_req, res) => {
    try {
        const { rows } = await pool.query(`
            SELECT COUNT(DISTINCT u.id)::int AS "totalUsers",
              COUNT(DISTINCT p.user_id)::int AS "usersTracking",
              COUNT(p.id) FILTER (WHERE p.is_active = TRUE)::int AS "activePregnancies",
              COUNT(u.id) FILTER (WHERE u.created_at >= NOW() - INTERVAL '7 days')::int AS "newUsersThisWeek"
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
        res.json({ stats: rows[0], users: users.rows });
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