import { Router } from "express";
import rateLimit from "express-rate-limit";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { env } from "../../../config/env.js";
import { findUserByEmail } from "../../../infrastructure/persistence/repositories/userRepository.js";
import { ACCESS_TOKEN_COOKIE } from "../cookies.js";
import { signAccessToken } from "../lib/jwt.js";
const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
});
function msFromJwtExpiry(expiresIn) {
    const m = /^(\d+)([dhms])$/.exec(expiresIn.trim());
    if (!m)
        return 7 * 24 * 60 * 60 * 1000;
    const n = Number(m[1]);
    const u = m[2];
    const mult = u === "d" ? 86400000 : u === "h" ? 3600000 : u === "m" ? 60000 : u === "s" ? 1000 : 86400000;
    return n * mult;
}
export function authRouter() {
    const r = Router();
    const loginLimiter = rateLimit({
        windowMs: 15 * 60 * 1000,
        max: 60,
        standardHeaders: true,
        legacyHeaders: false,
    });
    r.post("/login", loginLimiter, async (req, res) => {
        const parsed = loginSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: parsed.error.flatten() });
            return;
        }
        const { email, password } = parsed.data;
        const user = await findUserByEmail(email);
        if (!user) {
            res.status(401).json({ error: "Invalid credentials" });
            return;
        }
        if (user.isActive === false) {
            res.status(401).json({ error: "Invalid credentials" });
            return;
        }
        const ok = await bcrypt.compare(password, user.passwordHash);
        if (!ok) {
            res.status(401).json({ error: "Invalid credentials" });
            return;
        }
        const shipIds = (user.shipIds ?? []).map((id) => id.toString());
        const token = signAccessToken({
            sub: user._id.toString(),
            role: user.role,
            shipIds,
        });
        const maxAge = msFromJwtExpiry(env.jwtExpiresIn);
        const secure = process.env.NODE_ENV === "production";
        res.cookie(ACCESS_TOKEN_COOKIE, token, {
            httpOnly: true,
            secure,
            sameSite: "lax",
            path: "/",
            maxAge,
        });
        res.json({
            token,
            user: {
                id: user._id.toString(),
                email: user.email,
                name: user.name,
                role: user.role,
                shipIds,
            },
        });
    });
    r.post("/logout", (_req, res) => {
        res.clearCookie(ACCESS_TOKEN_COOKIE, { path: "/", httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" });
        res.json({ ok: true });
    });
    return r;
}
