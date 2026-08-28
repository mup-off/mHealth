import { Router } from "express";
import { pool } from "../config/db";
import { requireAuth, requireHealthWorker } from "../middleware/auth";
import { AuthRequest } from "../types/auth";

export const appointmentsRouter = Router();
appointmentsRouter.use(requireAuth);

const appointmentFields = `a.id, a.mother_id AS "motherId", a.health_worker_id AS "healthWorkerId",
  a.pregnancy_id AS "pregnancyId", TO_CHAR(a.scheduled_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS "scheduledAt",
  a.purpose, a.notes, a.status, a.created_at AS "createdAt", u.full_name AS "motherName"`;

appointmentsRouter.get("/", async (req: AuthRequest, res) => {
    try {
        const isWorker = req.user?.role === "health_worker" || req.user?.role === "admin";
        const { rows } = await pool.query(
            `SELECT ${appointmentFields} FROM appointments a JOIN users u ON u.id = a.mother_id
             LEFT JOIN mother_health_workers mhw ON mhw.mother_id = a.mother_id
             WHERE ${isWorker ? "a.health_worker_id = $1 OR (a.health_worker_id IS NULL AND mhw.health_worker_id = $1)" : "a.mother_id = $1"}
             ORDER BY a.scheduled_at ASC`,
            [req.user?.id]
        );
        res.json({ appointments: rows });
    } catch {
        res.status(500).json({ error: "Unable to load appointments" });
    }
});

appointmentsRouter.get("/:id", async (req: AuthRequest, res) => {
    try {
        const { rows } = await pool.query(`SELECT ${appointmentFields} FROM appointments a JOIN users u ON u.id = a.mother_id WHERE a.id = $1`, [req.params.id]);
        const appointment = rows[0];
        if (!appointment || (req.user?.role === "user" && appointment.motherId !== req.user.id) || (req.user?.role === "health_worker" && appointment.healthWorkerId && appointment.healthWorkerId !== req.user.id)) {
            res.status(404).json({ error: "Appointment not found" });
            return;
        }
        const visits = await pool.query(`SELECT id, appointment_id AS "appointmentId", visit_date AS "visitDate", gestational_week AS "gestationalWeek", findings, next_visit_date AS "nextVisitDate" FROM anc_visits WHERE appointment_id = $1 ORDER BY visit_date DESC`, [req.params.id]);
        res.json({ appointment, visits: visits.rows });
    } catch {
        res.status(500).json({ error: "Unable to load appointment" });
    }
});

appointmentsRouter.post("/", requireHealthWorker, async (req: AuthRequest, res) => {
    const { motherId, pregnancyId, scheduledAt, purpose, notes } = req.body ?? {};
    if (typeof motherId !== "string" || typeof scheduledAt !== "string" || typeof purpose !== "string" || !purpose.trim()) {
        res.status(400).json({ error: "motherId, scheduledAt, and purpose are required" });
        return;
    }
    try {
        const { rows } = await pool.query(`INSERT INTO appointments (mother_id, health_worker_id, pregnancy_id, scheduled_at, purpose, notes) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`, [motherId, req.user?.id, pregnancyId || null, scheduledAt, purpose.trim(), notes || null]);
        res.status(201).json({ appointment: rows[0] });
    } catch {
        res.status(400).json({ error: "Invalid appointment details" });
    }
});

appointmentsRouter.patch("/:id", requireHealthWorker, async (req: AuthRequest, res) => {
    const { scheduledAt, purpose, notes, status } = req.body ?? {};
    const allowedStatuses = ["scheduled", "confirmed", "completed", "cancelled"];
    if (status !== undefined && !allowedStatuses.includes(status)) {
        res.status(400).json({ error: "Invalid appointment status" });
        return;
    }
    try {
        const { rows } = await pool.query(`UPDATE appointments SET scheduled_at = COALESCE($1, scheduled_at), purpose = COALESCE($2, purpose), notes = COALESCE($3, notes), status = COALESCE($4, status), updated_at = NOW() WHERE id = $5 AND (health_worker_id = $6 OR health_worker_id IS NULL) RETURNING id`, [scheduledAt || null, purpose?.trim() || null, notes ?? null, status || null, req.params.id, req.user?.id]);
        if (!rows[0]) { res.status(404).json({ error: "Appointment not found" }); return; }
        res.json({ appointment: rows[0] });
    } catch {
        res.status(400).json({ error: "Unable to update appointment" });
    }
});

appointmentsRouter.post("/:id/visits", requireHealthWorker, async (req: AuthRequest, res) => {
    const { visitDate, gestationalWeek, findings, nextVisitDate } = req.body ?? {};
    if (typeof visitDate !== "string") { res.status(400).json({ error: "visitDate is required" }); return; }
    try {
        const { rows } = await pool.query(`INSERT INTO anc_visits (appointment_id, mother_id, health_worker_id, visit_date, gestational_week, findings, next_visit_date) SELECT id, mother_id, $1, $2, $3, $4, $5 FROM appointments WHERE id = $6 AND health_worker_id = $1 RETURNING id, appointment_id AS "appointmentId"`, [req.user?.id, visitDate, gestationalWeek || null, findings || null, nextVisitDate || null, req.params.id]);
        if (!rows[0]) { res.status(404).json({ error: "Appointment not found" }); return; }
        res.status(201).json({ visit: rows[0] });
    } catch {
        res.status(400).json({ error: "Invalid ANC visit details" });
    }
});
