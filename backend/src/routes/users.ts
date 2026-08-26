import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { AuthRequest } from "../types/auth";

export const usersRouter = Router();

usersRouter.get("/me", requireAuth, (req: AuthRequest, res) => {
    res.json({ user: req.user });
});
