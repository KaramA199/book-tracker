import path from "node:path";
import dotenv from "dotenv";

dotenv.config();

const DEFAULT_UPLOADS_DIR = path.join(__dirname, "../../uploads");

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  port: Number(process.env.PORT ?? 4000),
  databaseUrl: required("DATABASE_URL"),
  jwtSecret: required("JWT_SECRET"),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "7d",
  clientOrigin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173",
  uploadsDir: path.resolve(process.env.UPLOADS_DIR || DEFAULT_UPLOADS_DIR),
};
