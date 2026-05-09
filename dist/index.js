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
    server.listen(env.port, () => {
        console.log(`Marine Ops API listening on http://localhost:${env.port}`);
    });
}
main().catch((e) => {
    console.error(e);
    process.exit(1);
});
