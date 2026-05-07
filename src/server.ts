import express from "express";
import pinoHttp from "pino-http";
import { logger } from "./logger.js";
import { pool, query } from "./db/pool.js";
import { pollOnce } from "./services/poller.js";
import { getStats, listTickets } from "./repositories/auditRepo.js";
import { adminAuth } from "./middleware/adminAuth.js";

export function createServer() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));
  app.use(pinoHttp({ logger }));

  app.get("/health", (_req, res) => {
    res.json({ ok: true, service: "hh-vpage-dify-ai-bridge", version: "0.2.0" });
  });

  app.get("/ready", async (_req, res) => {
    try {
      await pool.query("SELECT 1");
      res.json({ ok: true });
    } catch (error) {
      res.status(503).json({ ok: false, error: String(error) });
    }
  });

  app.post("/admin/poll-once", adminAuth, async (_req, res) => {
    const result = await pollOnce();
    res.json(result);
  });

  app.get("/tickets", adminAuth, async (_req, res) => {
    res.json({ data: await listTickets() });
  });

  app.get("/stats", adminAuth, async (_req, res) => {
    res.json({ data: await getStats() });
  });

  app.get("/conversations/:conversationId/messages", adminAuth, async (req, res) => {
    const data = await query(
      "SELECT * FROM messages WHERE vpage_conversation_id = $1 ORDER BY created_at DESC LIMIT 100",
      [req.params.conversationId]
    );
    res.json({ data });
  });

  return app;
}
