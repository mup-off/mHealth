import { Router } from "express";
import { pool } from "../config/db";

export const healthTipsRouter = Router();

healthTipsRouter.get("/", async (req, res) => {
    const week = req.query.week ? Number(req.query.week) : undefined;
    const category = typeof req.query.category === "string" ? req.query.category : undefined;
    const language = typeof req.query.language === "string" ? req.query.language : "en";

    if (week !== undefined && (!Number.isInteger(week) || week < 1 || week > 40)) {
        res.status(400).json({ error: "week must be an integer from 1 to 40" });
        return;
    }
    if (!["en", "rw"].includes(language)) {
        res.status(400).json({ error: "language must be en or rw" });
        return;
    }

    const values: Array<number | string> = [language];
    const filters = ["language = $1"];
    if (week !== undefined) { values.push(week); filters.push(`week_number = $${values.length}`); }
    if (category) { values.push(category); filters.push(`category = $${values.length}`); }

    try {
        const { rows } = await pool.query(
            `SELECT id, week_number AS "weekNumber", category, language, title, content
       FROM health_tips WHERE ${filters.join(" AND ")} ORDER BY week_number, category`,
            values
        );
        res.json({ tips: rows });
    } catch {
        res.status(500).json({ error: "Unable to load health tips" });
    }
});
