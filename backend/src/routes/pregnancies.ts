import { Router } from "express";
import { pool } from "../config/db";
import { requireAuth } from "../middleware/auth";
import { AuthRequest } from "../types/auth";

export const pregnanciesRouter = Router();
pregnanciesRouter.use(requireAuth);

pregnanciesRouter.get("/current", async (req: AuthRequest, res) => {
    try {
        const { rows } = await pool.query(
            `SELECT id, TO_CHAR(last_menstrual_period, 'YYYY-MM-DD') AS "lastMenstrualPeriod", TO_CHAR(expected_due_date, 'YYYY-MM-DD') AS "expectedDueDate", is_active AS "isActive"
       FROM pregnancies WHERE user_id = $1 AND is_active = TRUE ORDER BY created_at DESC LIMIT 1`,
            [req.user?.id]
        );
        res.json({ pregnancy: rows[0] ?? null });
    } catch {
        res.status(500).json({ error: "Unable to load pregnancy" });
    }
});

pregnanciesRouter.put("/current", async (req: AuthRequest, res) => {
    const { lastMenstrualPeriod, expectedDueDate } = req.body ?? {};
    if (!lastMenstrualPeriod && !expectedDueDate) {
        res.status(400).json({ error: "lastMenstrualPeriod or expectedDueDate is required" });
        return;
    }
    try {
        const existing = await pool.query(
                        `SELECT id FROM pregnancies
                         WHERE user_id = $1 AND is_active = TRUE
                             AND (last_menstrual_period IS NOT NULL OR expected_due_date IS NOT NULL)
                         LIMIT 1`,
            [req.user?.id]
        );
        if (existing.rows.length > 0) {
            res.status(409).json({ error: "Pregnancy dates have already been saved and cannot be changed" });
            return;
        }
        const { rows } = await pool.query(
            `INSERT INTO pregnancies (user_id, last_menstrual_period, expected_due_date)
          VALUES ($1, $2, COALESCE($3::date, ($2::date + INTERVAL '9 months')::date))
             RETURNING id, TO_CHAR(last_menstrual_period, 'YYYY-MM-DD') AS "lastMenstrualPeriod", TO_CHAR(expected_due_date, 'YYYY-MM-DD') AS "expectedDueDate", is_active AS "isActive"`,
            [req.user?.id, lastMenstrualPeriod || null, expectedDueDate || null]
        );
        res.status(201).json({ pregnancy: rows[0] });
    } catch {
        res.status(400).json({ error: "Dates must use YYYY-MM-DD format" });
    }
});
