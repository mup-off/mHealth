import cors from "cors";
import express from "express";
import { healthRouter } from "./routes/health";
import { authRouter } from "./routes/auth";
import { usersRouter } from "./routes/users";
import { healthTipsRouter } from "./routes/healthTips";
import { pregnanciesRouter } from "./routes/pregnancies";
import { adminRouter } from "./routes/admin";
import { appointmentsRouter } from "./routes/appointments";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get("/", (_req, res) => {
    res.json({ message: "mHealth API — Maternal Health Mobile Assistant for Rwanda" });
  });

  app.use("/api/health", healthRouter);
  app.use("/api/auth", authRouter);
  app.use("/api/users", usersRouter);
  app.use("/api/health-tips", healthTipsRouter);
  app.use("/api/pregnancies", pregnanciesRouter);
  app.use("/api/admin", adminRouter);
  app.use("/api/appointments", appointmentsRouter);

  return app;
}
