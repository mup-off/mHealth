import { Router } from "express";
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