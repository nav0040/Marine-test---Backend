import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";
import { env } from "../../config/env.js";
import { openApiDocument } from "../openapi/openApiDocument.js";
import { errorMiddleware } from "../middleware/errorMiddleware.js";
import { auditRoutes } from "../routes/auditRoutes.js";
import { authRoutes } from "../routes/authRoutes.js";
import { dashboardRoutes } from "../routes/dashboardRoutes.js";
import { drillsRoutes } from "../routes/drillsRoutes.js";
import { maintenanceRoutes } from "../routes/maintenanceRoutes.js";
import { notificationsRoutes } from "../routes/notificationsRoutes.js";
import { shipsRoutes } from "../routes/shipsRoutes.js";
import { usersRoutes } from "../routes/usersRoutes.js";
export function createApp() {
    const app = express();
    if (env.trustProxy) {
        app.set("trust proxy", 1);
    }
    app.use(helmet({
        ...(env.enableApiDocs ? { contentSecurityPolicy: false } : {}),
    }));
    app.use(cors({
        origin: env.corsOrigin,
        credentials: true,
    }));
    app.use(cookieParser());
    app.use(express.json({ limit: "1mb" }));
    const globalLimiter = rateLimit({
        windowMs: 60 * 1000,
        max: 400,
        standardHeaders: true,
        legacyHeaders: false,
    });
    app.use(globalLimiter);
    app.get("/api/health", (_req, res) => {
        res.json({ status: "ok" });
    });
    if (env.enableApiDocs) {
        app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(openApiDocument));
    }
    app.use("/api/auth", authRoutes());
    app.use("/api/ships", shipsRoutes());
    app.use("/api/maintenance", maintenanceRoutes());
    app.use("/api/drills", drillsRoutes());
    app.use("/api/dashboard", dashboardRoutes());
    app.use("/api/notifications", notificationsRoutes());
    app.use("/api/users", usersRoutes());
    app.use("/api/audit", auditRoutes());
    app.use(errorMiddleware);
    return app;
}
