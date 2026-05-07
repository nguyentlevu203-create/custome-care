import pino from "pino";

export const logger = pino({
  level: process.env.LOG_LEVEL || "info",
  redact: [
    "req.headers.authorization",
    "authorization",
    "*.VPAGE_ACCESS_TOKEN",
    "*.DIFY_API_KEY",
    "*.ADMIN_TOKEN"
  ]
});
