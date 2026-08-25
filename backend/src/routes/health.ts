import { Router } from "express";
import { checkDbConnection } from "../config/db";

export const healthRouter = Router();

healthRouter.get("/", async (_req, res) => {
  try {
    const dbConnected = await checkDbConnection();
    res.json({
      status: "ok",
      service: "mHealth API",
      database: dbConnected ? "connected" : "disconnected",
      timestamp: new Date().toISOString(),
    });
  } catch {
    res.status(503).json({
      status: "degraded",
      service: "mHealth API",
      database: "disconnected",
      timestamp: new Date().toISOString(),
    });
  }
});
