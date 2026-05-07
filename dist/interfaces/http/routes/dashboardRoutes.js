import { Router } from "express";
import { z } from "zod";
import { buildDashboard, buildDashboardComplianceOnly, buildDashboardCrewSection, buildDashboardDrillsOnly, buildDashboardMaintenanceOnly, buildWeeklyComplianceTrend, } from "../../../application/DashboardService.js";
import { authMiddleware, canAccessShip } from "../middleware/authMiddleware.js";
function parseDashboardOptions(req) {
    const q = z
        .object({
        shipId: z.string().optional(),
        from: z.string().datetime().optional(),
        to: z.string().datetime().optional(),
    })
        .safeParse(req.query);
    if (!q.success) {
        return { status: 400, body: q.error.flatten() };
    }
    const user = req.user;
    const shipId = q.data.shipId;
    if (shipId && !canAccessShip(user, shipId)) {
        return { status: 403 };
    }
    const to = q.data.to ? new Date(q.data.to) : new Date();
    const from = q.data.from ? new Date(q.data.from) : new Date(to.getTime() - 30 * 24 * 60 * 60 * 1000);
    const shipIds = !shipId && user.role === "CREW" ? user.shipIds : undefined;
    return {
        shipId,
        shipIds,
        periodFrom: from,
        periodTo: to,
    };
}
export function dashboardRouter() {
    const r = Router();
    r.use(authMiddleware);
    r.get("/", async (req, res) => {
        const opts = parseDashboardOptions(req);
        if ("status" in opts) {
            res.status(opts.status).json(opts.status === 400 ? { error: opts.body } : { error: "Forbidden" });
            return;
        }
        const dash = await buildDashboard(opts);
        res.json(dash);
    });
    r.get("/maintenance-summary", async (req, res) => {
        const opts = parseDashboardOptions(req);
        if ("status" in opts) {
            res.status(opts.status).json(opts.status === 400 ? { error: opts.body } : { error: "Forbidden" });
            return;
        }
        res.json(await buildDashboardMaintenanceOnly(opts));
    });
    r.get("/drill-summary", async (req, res) => {
        const opts = parseDashboardOptions(req);
        if ("status" in opts) {
            res.status(opts.status).json(opts.status === 400 ? { error: opts.body } : { error: "Forbidden" });
            return;
        }
        res.json(await buildDashboardDrillsOnly(opts));
    });
    r.get("/compliance-summary", async (req, res) => {
        const opts = parseDashboardOptions(req);
        if ("status" in opts) {
            res.status(opts.status).json(opts.status === 400 ? { error: opts.body } : { error: "Forbidden" });
            return;
        }
        res.json(await buildDashboardComplianceOnly(opts));
    });
    r.get("/crew-summary", async (req, res) => {
        const opts = parseDashboardOptions(req);
        if ("status" in opts) {
            res.status(opts.status).json(opts.status === 400 ? { error: opts.body } : { error: "Forbidden" });
            return;
        }
        res.json(await buildDashboardCrewSection(opts));
    });
    r.get("/weekly-trend", async (req, res) => {
        const opts = parseDashboardOptions(req);
        if ("status" in opts) {
            res.status(opts.status).json(opts.status === 400 ? { error: opts.body } : { error: "Forbidden" });
            return;
        }
        const wq = z
            .object({
            weeks: z.coerce.number().int().min(2).max(52).optional(),
        })
            .safeParse(req.query);
        if (!wq.success) {
            res.status(400).json({ error: wq.error.flatten() });
            return;
        }
        const weeks = wq.data.weeks ?? 8;
        const trend = await buildWeeklyComplianceTrend({
            ...opts,
            weeks,
            anchorTo: opts.periodTo,
        });
        res.json(trend);
    });
    return r;
}
