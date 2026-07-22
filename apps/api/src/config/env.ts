import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  PORT: z.string().default("4000"),
  MONGO_URI: z.string().default("mongodb://localhost:27017/safevision"),
  JWT_ACCESS_SECRET: z.string().default("default_access_secret_12345"),
  JWT_REFRESH_SECRET: z.string().default("default_refresh_secret_12345"),
  INTERNAL_API_KEY: z.string().default("internal_api_key_secure_xyz"),
  AI_ENGINE_URL: z.string().default("http://localhost:8000"),
  GEMINI_API_KEY: z.string().default("mock_gemini_api_key"),
  SMTP_HOST: z.string().default("smtp.mailtrap.io"),
  SMTP_PORT: z.string().default("2525"),
  SMTP_USER: z.string().default("mock_user"),
  SMTP_PASS: z.string().default("mock_pass"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("❌ Environment validation failed:", parsed.error.format());
  process.exit(1);
}

export const env = parsed.data;
