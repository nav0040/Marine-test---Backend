import dotenv from "dotenv";
dotenv.config();
const DEV_JWT_PLACEHOLDER = "dev-only-change-me-minimum-thirty-two-characters";
function parseBool(v) {
    return v === "1" || v === "true" || v === "yes";
}
export const env = {
    port: Number(process.env.PORT ?? 4000),
    mongoUri: process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/marine_ops",
    jwtSecret: process.env.JWT_SECRET ?? DEV_JWT_PLACEHOLDER,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "7d",
    drillComplianceWindowHours: Number(process.env.COMPLIANCE_DRILL_WINDOW_HOURS ?? 24),
    corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:5173",
    /** Behind reverse proxy: TRUST_PROXY=1 so rate limiting uses X-Forwarded-For. */
    trustProxy: parseBool(process.env.TRUST_PROXY),
    /** Swagger UI disabled in production unless ENABLE_API_DOCS=true */
    enableApiDocs: process.env.NODE_ENV !== "production" || parseBool(process.env.ENABLE_API_DOCS),
    complianceWeights: {
        maintenance: 0.5,
        drills: 0.5,
    },
    minimumMaintenancePercent: 95,
    minimumDrillParticipationPercent: 90,
};
/** Call before binding HTTP (prevents default JWT secret in production). */
export function assertProductionSecurity() {
    if (process.env.NODE_ENV !== "production")
        return;
    const secret = process.env.JWT_SECRET ?? "";
    if (!secret || secret.length < 32 || secret === DEV_JWT_PLACEHOLDER) {
        throw new Error("Refusing to start in production: set JWT_SECRET to a random string of at least 32 characters (not the development default).");
    }
}
