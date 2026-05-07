import { config } from "./config.js";
import { logger } from "./logger.js";
import { createServer } from "./server.js";
import { startPoller } from "./services/poller.js";

const app = createServer();

app.listen(config.PORT, () => {
  logger.info({
    port: config.PORT,
    dryRun: config.DRY_RUN,
    autoReply: config.AUTO_REPLY_ENABLED,
    pollerEnabled: config.POLLER_ENABLED
  }, "HH Vpage x Dify AI Bridge started");

  startPoller();
});
