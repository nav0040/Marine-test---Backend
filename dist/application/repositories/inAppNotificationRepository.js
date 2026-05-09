import mongoose from "mongoose";
import { isMaintenanceOverdue } from "../../domain/compliance/ComplianceCalculator.js";
import { InAppNotificationModel } from "../../infrastructure/models/InAppNotificationModel.js";
import { drillRepository } from "./drillRepository.js";
import { maintenanceRepository } from "./maintenanceRepository.js";
function toObjectId(id) {
    try {
        return new mongoose.Types.ObjectId(id);
    }
    catch {
        return null;
    }
}
function parseNotificationIds(ids) {
    const out = [];
    for (const id of ids) {
        const oid = toObjectId(id);
        if (oid)
            out.push(oid);
    }
    return out;
}
/**
 * Reconciles persisted notifications with current compliance reality:
 * prunes stale rows, upserts eligible overdue maintenance and upcoming drills (48h horizon).
 * Each user has their own rows (crew vs admin scope matches existing list rules).
 */
export async function syncInAppNotificationsForPrincipal(user) {
    await drillRepository.reconcileMissedDrills();
    const now = new Date();
    const horizonMs = 48 * 60 * 60 * 1000;
    const horizonEnd = new Date(now.getTime() + horizonMs);
    let taskFilters = {};
    let drillFilters = {};
    if (user.role === "CREW") {
        taskFilters = { shipIds: user.shipIds, assignedUserId: user.id };
        drillFilters = { shipIds: user.shipIds };
    }
    const [taskResult, drillResult] = await Promise.all([
        maintenanceRepository.queryMaintenanceTasks(taskFilters),
        drillRepository.queryScheduledDrills(drillFilters),
    ]);
    const uid = toObjectId(user.id);
    if (!uid)
        return;
    const overdueTasks = taskResult.items.filter((t) => isMaintenanceOverdue(t, now));
    const upcomingDrills = drillResult.items.filter((d) => d.status === "SCHEDULED" && d.scheduledAt >= now && d.scheduledAt <= horizonEnd);
    const maintIds = overdueTasks.map((t) => new mongoose.Types.ObjectId(t.id));
    const drillIds = upcomingDrills.map((d) => new mongoose.Types.ObjectId(d.id));
    if (maintIds.length === 0) {
        await InAppNotificationModel.deleteMany({ userId: uid, kind: "MAINTENANCE_OVERDUE" });
    }
    else {
        await InAppNotificationModel.deleteMany({
            userId: uid,
            kind: "MAINTENANCE_OVERDUE",
            sourceId: { $nin: maintIds },
        });
    }
    if (drillIds.length === 0) {
        await InAppNotificationModel.deleteMany({ userId: uid, kind: "DRILL_UPCOMING" });
    }
    else {
        await InAppNotificationModel.deleteMany({
            userId: uid,
            kind: "DRILL_UPCOMING",
            sourceId: { $nin: drillIds },
        });
    }
    for (const t of overdueTasks) {
        const sid = new mongoose.Types.ObjectId(t.id);
        await InAppNotificationModel.updateOne({ userId: uid, kind: "MAINTENANCE_OVERDUE", sourceId: sid }, {
            $set: {
                severity: "warning",
                title: `Overdue maintenance: ${t.title}`,
                detail: `Was due ${t.dueDate.toISOString()}`,
            },
            $setOnInsert: {
                userId: uid,
                kind: "MAINTENANCE_OVERDUE",
                sourceId: sid,
                read: false,
            },
        }, { upsert: true });
    }
    for (const d of upcomingDrills) {
        const sid = new mongoose.Types.ObjectId(d.id);
        await InAppNotificationModel.updateOne({ userId: uid, kind: "DRILL_UPCOMING", sourceId: sid }, {
            $set: {
                severity: "info",
                title: `Upcoming drill: ${d.drillType}`,
                detail: `Scheduled ${d.scheduledAt.toISOString()}`,
            },
            $setOnInsert: {
                userId: uid,
                kind: "DRILL_UPCOMING",
                sourceId: sid,
                read: false,
            },
        }, { upsert: true });
    }
}
function sortNotificationDtos(items) {
    return [...items].sort((a, b) => {
        if (a.severity !== b.severity)
            return a.severity === "warning" ? -1 : 1;
        return a.detail.localeCompare(b.detail);
    });
}
export async function listInAppNotificationDtos(userId) {
    const uid = toObjectId(userId);
    if (!uid)
        return { items: [] };
    const docs = await InAppNotificationModel.find({ userId: uid }).sort({ updatedAt: -1 }).lean();
    const items = docs.map((d) => ({
        id: d._id.toString(),
        kind: d.kind,
        severity: d.severity,
        title: d.title,
        detail: d.detail,
        createdAt: d.createdAt
            ? new Date(d.createdAt).toISOString()
            : new Date(0).toISOString(),
        read: Boolean(d.read),
    }));
    return { items: sortNotificationDtos(items) };
}
export async function markInAppNotificationsRead(userId, ids) {
    const uid = toObjectId(userId);
    if (!uid || ids.length === 0)
        return;
    const oids = parseNotificationIds(ids);
    if (!oids.length)
        return;
    await InAppNotificationModel.updateMany({ _id: { $in: oids }, userId: uid }, { $set: { read: true } });
}
export async function markInAppNotificationsUnread(userId, ids) {
    const uid = toObjectId(userId);
    if (!uid || ids.length === 0)
        return;
    const oids = parseNotificationIds(ids);
    if (!oids.length)
        return;
    await InAppNotificationModel.updateMany({ _id: { $in: oids }, userId: uid }, { $set: { read: false } });
}
export async function markAllInAppNotificationsRead(userId) {
    const uid = toObjectId(userId);
    if (!uid)
        return;
    await InAppNotificationModel.updateMany({ userId: uid, read: false }, { $set: { read: true } });
}
