import { Router } from "express";
import rateLimit from "express-rate-limit";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import * as compositionRoot from "../compositionRoot.js";
export function authRoutes() {
    const r = Router();
    const loginLimiter = rateLimit({
        windowMs: 15 * 60 * 1000,
        max: 60,
        standardHeaders: true,
        legacyHeaders: false,
    });
    r.get("/bootstrap", authMiddleware, asyncHandler(compositionRoot.authenticationController.bootstrap));
    r.post("/login", loginLimiter, asyncHandler(compositionRoot.authenticationController.login));
    r.post("/logout", asyncHandler(compositionRoot.authenticationController.logout));
    return r;
}
