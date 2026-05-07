import dotenv from "dotenv";
dotenv.config();
export const env = {
    port: Number(process.env.PORT ?? 4000),
    mongoUri: process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/marine_ops",
    jwtSecret: process.env.JWT_SECRET ?? "dev-only-change-me-minimum-thirty-two-characters",
    jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "7d",
    drillComplianceWindowHours: Number(process.env.COMPLIANCE_DRILL_WINDOW_HOURS ?? 24),
    corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:5173",
    complianceWeights: {
        maintenance: 0.5,
        drills: 0.5,
    },
    minimumMaintenancePercent: 95,
    minimumDrillParticipationPercent: 90,
};
