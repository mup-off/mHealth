import { Router } from "express";
import { pool } from "../config/db";
import { requireAuth, requireHealthWorker } from "../middleware/auth";
import { AuthRequest } from "../types/auth";

export const usersRouter = Router();

usersRouter.get("/me", requireAuth, (req: AuthRequest, res) => {
    res.json({ user: req.user });
});

usersRouter.get("/mothers", requireAuth, requireHealthWorker, async (_req, res) => {
    try {
        const { rows } = await pool.query(
            `SELECT id, full_name AS "fullName", phone FROM users WHERE role = 'user' ORDER BY full_name`
        );
        res.json({ users: rows });
    } catch {
        res.status(500).json({ error: "Unable to load mothers" });
    }
});
