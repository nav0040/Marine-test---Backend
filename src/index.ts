import http from "node:http";
import mongoose from "mongoose";
import { assertProductionSecurity, env } from "./config/env.js";
import { createApp } from "./infrastructure/http/createApp.js";
import { attachSocketIo } from "./infrastructure/realtime/socketServer.js";

async function main() {
  assertProductionSecurity();
  await mongoose.connect(env.mongoUri);
  const app = createApp();
  const server = http.createServer(app);
  attachSocketIo(server);
  const host = process.env.RENDER ? "0.0.0.0" : undefined;
  server.listen(env.port, host, () => {
    console.log(`Marine Ops API listening on http://localhost:${env.port}`);
  });
}

main().catch((e) => {
  const message = e instanceof Error ? e.message : String(e);
  console.error("[marine-ops-api] failed to start:", message);
  if (e instanceof Error && e.stack) console.error(e.stack);
  process.exit(1);
});
