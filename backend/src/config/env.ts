import dotenv from "dotenv";
import path from "path";

dotenv.config();
dotenv.config({ path: path.resolve(process.cwd(), "../.env") });

function requireEnv(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  port: Number(process.env.PORT ?? 5000),
  nodeEnv: process.env.NODE_ENV ?? "development",
  db: {
    host: requireEnv("DB_HOST", "localhost"),
    port: Number(process.env.DB_PORT ?? 5432),
    name: requireEnv("DB_NAME", "mubyeyidb"),
    user: requireEnv("DB_USER", "dev"),
    password: requireEnv("DB_PASSWORD"),
  },
  jwtSecret: process.env.JWT_SECRET ?? "dev-only-change-me",
};
