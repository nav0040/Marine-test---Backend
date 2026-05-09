import { ACCESS_TOKEN_COOKIE } from "../../infrastructure/http/cookies.js";
import { validateBody } from "../../infrastructure/validation/validateRequest.js";
import { loginBodySchema } from "../../infrastructure/validation/schemas/authSchemas.js";
export class AuthenticationController {
    useCase;
    constructor(useCase) {
        this.useCase = useCase;
    }
    login = async (req, res, next) => {
        try {
            const body = await validateBody(loginBodySchema, req.body);
            const out = await this.useCase.login(body);
            const secure = process.env.NODE_ENV === "production";
            res.cookie(ACCESS_TOKEN_COOKIE, out.token, {
                httpOnly: true,
                secure,
                sameSite: "lax",
                path: "/",
                maxAge: out.maxAgeMs,
            });
            res.json({ token: out.token, user: out.user });
        }
        catch (e) {
            next(e);
        }
    };
    logout = async (_req, res, next) => {
        try {
            const secure = process.env.NODE_ENV === "production";
            res.clearCookie(ACCESS_TOKEN_COOKIE, { path: "/", httpOnly: true, sameSite: "lax", secure });
            res.json({ ok: true });
        }
        catch (e) {
            next(e);
        }
    };
    /** GET /api/auth/bootstrap — valid cookie or Bearer; returns fresh JWT (memory / WebSocket). */
    bootstrap = async (req, res, next) => {
        try {
            const out = await this.useCase.bootstrapSession(req.user.id);
            res.json(out);
        }
        catch (e) {
            next(e);
        }
    };
}
