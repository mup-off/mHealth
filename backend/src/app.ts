import cors from "cors";
import express from "express";
import { healthRouter } from "./routes/health";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get("/", (_req, res) => {
    res.json({ message: "mHealth API — Maternal Health Mobile Assistant for Rwanda" });
  });

  app.use("/api/health", healthRouter);

  return app;
}
