import request from "supertest";
import { createApp } from "../infrastructure/http/createApp.js";
describe("HTTP API", () => {
    it("GET /api/health returns ok", async () => {
        const app = createApp();
        const res = await request(app).get("/api/health");
        expect(res.status).toBe(200);
        expect(res.body).toEqual({ status: "ok" });
    });
});
