import { Router } from "express";
import { buildInAppNotifications } from "../../../application/InAppNotificationService.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
export function notificationsRouter() {
    const r = Router();
    r.use(authMiddleware);
    r.get("/", async (req, res) => {
        const user = req.user;
        const payload = await buildInAppNotifications({
            role: user.role,
            shipIds: user.shipIds,
            userId: user.id,
        });
        res.json(payload);
    });
    return r;
}
