import { Router } from "express";
import { pool } from "../config/db";
import { requireAuth, requireHealthWorker } from "../middleware/auth";
import { AuthRequest } from "../types/auth";

export const usersRouter = Router();

usersRouter.get("/me", requireAuth, (req: AuthRequest, res) => {
    res.json({ user: req.user });
});

usersRouter.get("/mothers", requireAuth, requireHealthWorker, async (req: AuthRequest, res) => {
    try {
        const { rows } = await pool.query(
            `SELECT u.id, u.full_name AS "fullName", u.phone FROM users u
                 LEFT JOIN mother_health_workers mhw ON mhw.mother_id = u.id
                 WHERE u.role = 'user' AND ($1 = 'admin' OR mhw.health_worker_id = $2)
                 ORDER BY u.full_name`,
            [req.user?.role, req.user?.id]
        );
        res.json({ users: rows });
    } catch {
        res.status(500).json({ error: "Unable to load mothers" });
    }
});
