import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

function parseBool(value: unknown): boolean | undefined {
  if (value === undefined) return undefined;
  if (typeof value === "boolean") return value;
  const s = String(value).trim().toLowerCase();
  if (["true", "1", "yes", "y"].includes(s)) return true;
  if (["false", "0", "no", "n"].includes(s)) return false;
  return undefined;
}

const boolEnv = z.preprocess(parseBool, z.boolean());

const schema = z.object({
  NODE_ENV: z.string().default("development"),
  PORT: z.coerce.number().default(8080),
  DATABASE_URL: z.string(),

  ADMIN_TOKEN: z.string().min(12),

  VPAGE_API_BASE: z.string().url().default("https://vpage.open.nhanh.vn/v3.0"),
  VPAGE_APP_ID: z.string(),
  VPAGE_BUSINESS_ID: z.string(),
  VPAGE_ACCESS_TOKEN: z.string(),

  DIFY_API_BASE: z.string().url().default("https://api.dify.ai/v1"),
  DIFY_API_KEY: z.string(),
  DIFY_RESPONSE_MODE: z.enum(["blocking", "streaming"]).default("blocking"),

  POLLER_ENABLED: boolEnv.default(false),
  POLL_INTERVAL_SECONDS: z.coerce.number().default(45),
  POLL_PAGE_SIZE: z.coerce.number().default(30),
  MAX_REPLY_CHARS: z.coerce.number().default(900),
  DRY_RUN: boolEnv.default(true),
  AUTO_REPLY_ENABLED: boolEnv.default(false),
  SAFE_AUTO_REPLY_TYPES: z.string().default("product_advice,faq,usage,channel_link,price_general"),

  HUMAN_HANDOFF_MESSAGE: z.string().default("Dạ em đã nhận thông tin của mình và chuyển CSKH phụ trách hỗ trợ trực tiếp ạ."),

  BACKFILL_MAX_CONVERSATIONS: z.coerce.number().default(500),
  BACKFILL_MESSAGE_PAGE_SIZE: z.coerce.number().default(50)
});

export const config = schema.parse(process.env);

export const safeAutoReplyTypes = new Set(
  config.SAFE_AUTO_REPLY_TYPES.split(",").map((s) => s.trim()).filter(Boolean)
);
