import { recordAuditAndEmit } from "../../domainEvents.js";
import { env } from "../../../config/env.js";
import { AppError } from "../../../domain/AppError.js";
import { canAccessShip } from "../../../domain/shipAccess.js";
import { clampLimit, clampPage } from "../../../infrastructure/listPagination.js";
export class DrillManagementUseCase {
    drills;
    constructor(drills) {
        this.drills = drills;
    }
    async listDrills(user, q) {
        await this.drills.reconcileMissedDrills();
        const filters = {};
        if (user.role === "CREW") {
            filters.shipIds = user.shipIds;
        }
        if (q.shipId) {
            if (!canAccessShip(user, q.shipId)) {
                throw new AppError(403, "Cannot access this ship", { error: "Cannot access this ship" });
            }
            if (user.role === "CREW") {
                filters.shipId = q.shipId;
                filters.shipIds = undefined;
            }
            else {
                filters.shipId = q.shipId;
            }
        }
        if (q.scheduledFrom)
            filters.scheduledFrom = new Date(q.scheduledFrom);
        if (q.scheduledTo)
            filters.scheduledTo = new Date(q.scheduledTo);
        if (!q.includeCancelled) {
            filters.excludeCancelled = true;
        }
        const page = clampPage(q.page);
        const limit = clampLimit(q.limit);
        const result = await this.drills.queryScheduledDrills(filters, { page, limit });
        return {
            drills: result.items.map((d) => ({
                id: d.id,
                shipId: d.shipId,
                drillType: d.drillType,
                scheduledAt: d.scheduledAt.toISOString(),
                complianceWindowEndsAt: d.complianceWindowEndsAt.toISOString(),
                status: d.status,
                expectedParticipants: d.expectedParticipants,
                attendance: d.attendance,
                completedAt: d.completedAt?.toISOString() ?? null,
            })),
            total: result.total,
            page: result.page ?? page,
            pageSize: result.pageSize ?? limit,
        };
    }
    async scheduleDrill(user, body) {
        if (user.role !== "ADMIN") {
            throw new AppError(403, "Only administrators can schedule drills", { error: "Only administrators can schedule drills" });
        }
        if (!canAccessShip(user, body.shipId)) {
            throw new AppError(403, "Forbidden", { error: "Forbidden" });
        }
        const scheduledAt = new Date(body.scheduledAt);
        const complianceWindowEndsAt = new Date(scheduledAt.getTime() + env.drillComplianceWindowHours * 60 * 60 * 1000);
        const drill = await this.drills.createScheduledDrill({
            shipId: body.shipId,
            drillType: body.drillType,
            scheduledAt,
            complianceWindowEndsAt,
            expectedParticipants: body.expectedParticipants,
            createdById: user.id,
        });
        await recordAuditAndEmit({
            actorId: user.id,
            action: "DRILL_SCHEDULED",
            entityType: "ScheduledDrill",
            entityId: drill.id,
            summary: `Scheduled ${drill.drillType}`,
            metadata: { shipId: drill.shipId, scheduledAt: drill.scheduledAt.toISOString() },
        });
        return drill;
    }
    async patchAttendance(user, drillId, attendance) {
        const drill = await this.drills.findDrillById(drillId);
        if (!drill) {
            throw new AppError(404, "Not found", { error: "Not found" });
        }
        if (!canAccessShip(user, drill.shipId)) {
            throw new AppError(403, "Forbidden", { error: "Forbidden" });
        }
        const prevAttendance = drill.attendance;
        const updated = await this.drills.setDrillAttendance(drillId, attendance);
        await recordAuditAndEmit({
            actorId: user.id,
            action: "DRILL_ATTENDANCE_UPDATED",
            entityType: "ScheduledDrill",
            entityId: drillId,
            summary: "Attendance updated",
            diff: {
                before: { attendance: prevAttendance },
                after: { attendance: updated?.attendance ?? [] },
            },
            metadata: { shipId: drill.shipId },
        });
        return updated;
    }
    async completeDrill(user, drillId) {
        const drill = await this.drills.findDrillById(drillId);
        if (!drill) {
            throw new AppError(404, "Not found", { error: "Not found" });
        }
        if (!canAccessShip(user, drill.shipId)) {
            throw new AppError(403, "Forbidden", { error: "Forbidden" });
        }
        if (drill.status !== "SCHEDULED") {
            throw new AppError(400, "Drill cannot be completed", { error: "Drill cannot be completed" });
        }
        const now = new Date();
        if (now > drill.complianceWindowEndsAt) {
            throw new AppError(400, "Compliance window has ended", { error: "Compliance window has ended" });
        }
        const updated = await this.drills.completeScheduledDrill(drillId);
        await recordAuditAndEmit({
            actorId: user.id,
            action: "DRILL_COMPLETED",
            entityType: "ScheduledDrill",
            entityId: drillId,
            summary: `Completed drill ${drill.drillType}`,
            metadata: { shipId: drill.shipId },
        });
        return updated;
    }
    async cancelDrill(user, drillId) {
        if (user.role !== "ADMIN") {
            throw new AppError(403, "Only administrators can cancel drills", { error: "Only administrators can cancel drills" });
        }
        const drill = await this.drills.findDrillById(drillId);
        if (!drill) {
            throw new AppError(404, "Not found", { error: "Not found" });
        }
        if (!canAccessShip(user, drill.shipId)) {
            throw new AppError(403, "Forbidden", { error: "Forbidden" });
        }
        if (drill.status !== "SCHEDULED") {
            throw new AppError(400, "Only scheduled drills can be cancelled", {
                error: "Only scheduled drills can be cancelled",
            });
        }
        const updated = await this.drills.cancelScheduledDrill(drillId);
        await recordAuditAndEmit({
            actorId: user.id,
            action: "DRILL_CANCELLED",
            entityType: "ScheduledDrill",
            entityId: drillId,
            summary: `Cancelled drill ${drill.drillType}`,
            metadata: { shipId: drill.shipId },
        });
        return updated;
    }
}
