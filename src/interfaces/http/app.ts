import cookieParser from "cookie-parser";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import swaggerUi from "swagger-ui-express";
import { env } from "../../config/env.js";
import { openApiDocument } from "./openapi/openApiDocument.js";
import { auditRouter } from "./routes/auditRoutes.js";
import { authRouter } from "./routes/authRoutes.js";
import { shipsRouter } from "./routes/shipsRoutes.js";
import { maintenanceRouter } from "./routes/maintenanceRoutes.js";
import { drillsRouter } from "./routes/drillsRoutes.js";
import { dashboardRouter } from "./routes/dashboardRoutes.js";
import { usersRouter } from "./routes/usersRoutes.js";
import { notificationsRouter } from "./routes/notificationsRoutes.js";

export function createApp() {
  const app = express();
  app.use(helmet());
  app.use(
    cors({
      origin: env.corsOrigin,
      credentials: true,
    })
  );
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

  app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(openApiDocument as Record<string, unknown>));

  app.use("/api/auth", authRouter());
  app.use("/api/ships", shipsRouter());
  app.use("/api/maintenance", maintenanceRouter());
  app.use("/api/drills", drillsRouter());
  app.use("/api/dashboard", dashboardRouter());
  app.use("/api/notifications", notificationsRouter());
  app.use("/api/users", usersRouter());
  app.use("/api/audit", auditRouter());

  app.use(
    (
      err: Error,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      console.error(err);
      res.status(500).json({ error: "Internal server error" });
    }
  );

  return app;
}
