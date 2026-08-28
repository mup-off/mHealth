import jwt from "jsonwebtoken";
import { Response, NextFunction } from "express";
import { env } from "../config/env";
import { AuthRequest, AuthUser } from "../types/auth";

export function createToken(user: AuthUser): string {
    return jwt.sign({ user }, env.jwtSecret, { expiresIn: "7d" });
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
    const header = req.header("authorization");
    const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;

    if (!token) {
        res.status(401).json({ error: "Authentication required" });
        return;
    }

    try {
        const payload = jwt.verify(token, env.jwtSecret) as { user?: AuthUser };
        if (!payload.user?.id) throw new Error("Invalid token payload");
        req.user = payload.user;
        next();
    } catch {
        res.status(401).json({ error: "Invalid or expired token" });
    }
}

export function requireAdmin(req: AuthRequest, res: Response, next: NextFunction) {
    if (req.user?.role !== "admin") {
        res.status(403).json({ error: "Administrator access required" });
        return;
    }
    next();
}

export function requireHealthWorker(req: AuthRequest, res: Response, next: NextFunction) {
    if (req.user?.role !== "health_worker" && req.user?.role !== "admin") {
        res.status(403).json({ error: "Health worker access required" });
        return;
    }
    next();
}
