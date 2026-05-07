import mongoose from "mongoose";
import { env } from "./config/env.js";
import { createApp } from "./interfaces/http/app.js";
async function main() {
    await mongoose.connect(env.mongoUri);
    const app = createApp();
    app.listen(env.port, () => {
        console.log(`Marine Ops API listening on http://localhost:${env.port}`);
    });
}
main().catch((e) => {
    console.error(e);
    process.exit(1);
});
