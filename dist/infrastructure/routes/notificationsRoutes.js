import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import * as compositionRoot from "../compositionRoot.js";
export function notificationsRoutes() {
    const r = Router();
    r.use(authMiddleware);
    r.get("/", asyncHandler(compositionRoot.notificationController.list));
    r.patch("/read", asyncHandler(compositionRoot.notificationController.markRead));
    r.patch("/unread", asyncHandler(compositionRoot.notificationController.markUnread));
    r.post("/read-all", asyncHandler(compositionRoot.notificationController.markAllRead));
    return r;
}
