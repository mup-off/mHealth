import { Router } from "express";
import bcrypt from "bcryptjs";
import { pool } from "../config/db";
import { createToken } from "../middleware/auth";
import { AuthUser } from "../types/auth";

export const authRouter = Router();

function toUser(row: { id: string; full_name: string; phone: string; preferred_language: string; username?: string; role?: "user" | "health_worker" | "admin" }): AuthUser {
    return {
        id: row.id,
        fullName: row.full_name,
        phone: row.phone,
        preferredLanguage: row.preferred_language,
        username: row.username,
        role: row.role ?? "user",
    };
}

authRouter.post("/register", async (req, res) => {
    const { fullName, phone, password, preferredLanguage = "rw" } = req.body ?? {};
    if (typeof fullName !== "string" || fullName.trim().length < 2 ||
        typeof phone !== "string" || phone.trim().length < 3 ||
        typeof password !== "string" || password.length < 8) {
        res.status(400).json({ error: "fullName, phone, and a password of at least 8 characters are required" });
        return;
    }

    try {
        const passwordHash = await bcrypt.hash(password, 12);
        const { rows } = await pool.query(
            `INSERT INTO users (full_name, phone, preferred_language, password_hash)
       VALUES ($1, $2, $3, $4)
       RETURNING id, full_name, phone, preferred_language`,
            [fullName.trim(), phone.trim(), preferredLanguage, passwordHash]
        );
        const user = toUser(rows[0]);
        res.status(201).json({ user, token: createToken(user) });
    } catch (error: unknown) {
        if ((error as { code?: string }).code === "23505") {
            res.status(409).json({ error: "A user with this phone already exists" });
            return;
        }
        res.status(500).json({ error: "Unable to create account" });
    }
});

authRouter.post("/login", async (req, res) => {
    const { phone, password } = req.body ?? {};
    if (typeof phone !== "string" || typeof password !== "string") {
        res.status(400).json({ error: "phone and password are required" });
        return;
    }

    const { rows } = await pool.query(
        `SELECT id, full_name, phone, preferred_language, username, role, password_hash
    FROM users WHERE phone = $1 OR username = $1`,
        [phone.trim()]
    );
    const row = rows[0];
    if (!row?.password_hash || !(await bcrypt.compare(password, row.password_hash))) {
        res.status(401).json({ error: "Invalid username, phone, or password" });
        return;
    }

    const user = toUser(row);
    res.json({ user, token: createToken(user) });
});
