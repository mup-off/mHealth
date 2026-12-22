import { Router } from "express";
import { pool } from "../config/db";
import { requireAuth } from "../middleware/auth";
import { AuthRequest } from "../types/auth";

export const pregnanciesRouter = Router();

const pregnancyFields = `id, TO_CHAR(last_menstrual_period, 'YYYY-MM-DD') AS "lastMenstrualPeriod",
  TO_CHAR(expected_due_date, 'YYYY-MM-DD') AS "expectedDueDate", is_active AS "isActive"`;

pregnanciesRouter.use(requireAuth);

pregnanciesRouter.get("/current", async (req: AuthRequest, res) => {
    try {
        const { rows } = await pool.query(
            `SELECT ${pregnancyFields}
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
    // One day of slack because the server clock may be behind the user's local date.
    if (lastMenstrualPeriod && new Date(lastMenstrualPeriod).getTime() > Date.now() + 86400000) {
        res.status(400).json({ error: "The last period cannot be in the future" });
        return;
    }
    // A due date is 280 days (40 weeks) after the first day of the last period.
    const values = [req.user?.id, lastMenstrualPeriod || null, expectedDueDate || null];
    try {
        const updated = await pool.query(
            `UPDATE pregnancies
             SET last_menstrual_period = $2::date, expected_due_date = COALESCE($3::date, $2::date + 280), updated_at = NOW()
             WHERE id = (SELECT id FROM pregnancies WHERE user_id = $1 AND is_active = TRUE ORDER BY created_at DESC LIMIT 1)
             RETURNING ${pregnancyFields}`,
            values
        );
        if (updated.rows[0]) {
            res.json({ pregnancy: updated.rows[0] });
            return;
        }
        const created = await pool.query(
            `INSERT INTO pregnancies (user_id, last_menstrual_period, expected_due_date)
             VALUES ($1, $2::date, COALESCE($3::date, $2::date + 280))
             RETURNING ${pregnancyFields}`,
            values
        );
        res.status(201).json({ pregnancy: created.rows[0] });
    } catch {
        res.status(400).json({ error: "Dates must use YYYY-MM-DD format" });
    }
});
