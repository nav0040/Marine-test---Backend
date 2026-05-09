/**
 * Fleet KPI aggregation: reads repositories, applies compliance rules from {@link ComplianceCalculator},
 * and builds dashboard API payloads. Kept as one module so period math and serialization stay in sync with `/api/dashboard`.
 */
import { env } from "../config/env.js";
import { completedMaintenancePercent, drillParticipationPercent, isDrillMissed, isMaintenanceOverdue, weightedOverall, } from "../domain/compliance/ComplianceCalculator.js";
import { drillRepository } from "./repositories/drillRepository.js";
import { maintenanceRepository } from "./repositories/maintenanceRepository.js";
import { countCrewCreatedInScope, countCrewInScope, } from "./repositories/userRepository.js";
function maintFilters(opts) {
    return opts.shipId ? { shipId: opts.shipId } : opts.shipIds?.length ? { shipIds: opts.shipIds } : {};
}
function drillFilters(opts) {
    return opts.shipId ? { shipId: opts.shipId } : opts.shipIds?.length ? { shipIds: opts.shipIds } : {};
}
function crewScopeFromDashboard(opts) {
    if (opts.shipId)
        return { shipId: opts.shipId };
    if (opts.shipIds?.length)
        return { shipIds: opts.shipIds };
    return {};
}
export async function queryDashboardTasks(opts) {
    const r = await maintenanceRepository.queryMaintenanceTasks(maintFilters(opts));
    return r.items;
}
export async function queryDashboardDrills(opts) {
    const r = await drillRepository.queryScheduledDrills(drillFilters(opts));
    return r.items;
}
export async function reconcileDashboardDrills() {
    await drillRepository.reconcileMissedDrills();
}
export function serializeTask(t) {
    return {
        id: t.id,
        shipId: t.shipId,
        title: t.title,
        description: t.description,
        dueDate: t.dueDate.toISOString(),
        status: t.status,
        assignedUserIds: t.assignedUserIds,
        completedAt: t.completedAt?.toISOString() ?? null,
        notesCount: t.notes.length,
    };
}
export function serializeDrill(d) {
    return {
        id: d.id,
        shipId: d.shipId,
        drillType: d.drillType,
        scheduledAt: d.scheduledAt.toISOString(),
        complianceWindowEndsAt: d.complianceWindowEndsAt.toISOString(),
        status: d.status,
        expectedParticipants: d.expectedParticipants,
        attendanceCount: d.attendance.filter((a) => a.attended).length,
        completedAt: d.completedAt?.toISOString() ?? null,
    };
}
export function computeComplianceMetrics(allTasks, allDrills, opts) {
    const window = { from: opts.periodFrom, to: opts.periodTo };
    const maintenancePct = completedMaintenancePercent(allTasks, window);
    const drillPct = drillParticipationPercent(allDrills, window);
    const overall = weightedOverall(maintenancePct, drillPct, env.complianceWeights.maintenance, env.complianceWeights.drills);
    const passesM = maintenancePct === null || maintenancePct >= env.minimumMaintenancePercent;
    const passesD = drillPct === null || drillPct >= env.minimumDrillParticipationPercent;
    const isHealthy = passesM && passesD;
    return {
        completedMaintenancePercent: maintenancePct,
        drillParticipationPercent: drillPct,
        overallWeightedPercent: overall,
        passesMaintenanceGate: passesM,
        passesDrillGate: passesD,
        isOverallHealthy: isHealthy,
        weights: {
            maintenance: env.complianceWeights.maintenance,
            drills: env.complianceWeights.drills,
        },
        period: { from: opts.periodFrom.toISOString(), to: opts.periodTo.toISOString() },
        gateHints: {
            failsMaintenanceGate: !passesM,
            failsDrillGate: !passesD,
            summary: !passesM && !passesD
                ? "Both maintenance on-time rate and drill participation are below configured gates."
                : !passesM
                    ? "Maintenance on-time completion rate is below the minimum gate."
                    : !passesD
                        ? "Drill participation rate is below the minimum gate."
                        : null,
        },
    };
}
export function computeMaintenanceSection(allTasks, period, now) {
    const openTasks = allTasks.filter((t) => t.status === "PENDING" || t.status === "IN_PROGRESS");
    const overdueTasks = allTasks.filter((t) => isMaintenanceOverdue(t, now));
    const overdueByShip = {};
    for (const t of overdueTasks) {
        overdueByShip[t.shipId] = (overdueByShip[t.shipId] ?? 0) + 1;
    }
    const completedInPeriod = allTasks.filter((t) => t.status === "COMPLETED" &&
        t.completedAt &&
        t.completedAt >= period.from &&
        t.completedAt <= period.to);
    return {
        openCount: openTasks.length,
        overdueCount: overdueTasks.length,
        completedInPeriodCount: completedInPeriod.length,
        overdueTasks: overdueTasks.slice(0, 20).map(serializeTask),
        overdueByShip,
    };
}
export function computeDrillsSection(allDrills, now) {
    const upcomingDrills = allDrills
        .filter((d) => d.status === "SCHEDULED" && d.scheduledAt >= now)
        .sort((a, b) => a.scheduledAt.getTime() - b.scheduledAt.getTime())
        .slice(0, 10);
    const missedDrills = allDrills.filter((d) => d.status === "MISSED" || (d.status === "SCHEDULED" && isDrillMissed(d, now)));
    return {
        upcoming: upcomingDrills.map(serializeDrill),
        missed: missedDrills.map(serializeDrill),
    };
}
export async function buildDashboardMaintenanceOnly(opts) {
    await reconcileDashboardDrills();
    const allTasks = await queryDashboardTasks(opts);
    const window = { from: opts.periodFrom, to: opts.periodTo };
    const now = new Date();
    return computeMaintenanceSection(allTasks, window, now);
}
export async function buildDashboardDrillsOnly(opts) {
    await reconcileDashboardDrills();
    const allDrills = await queryDashboardDrills(opts);
    const now = new Date();
    return computeDrillsSection(allDrills, now);
}
export async function buildDashboardComplianceOnly(opts) {
    await reconcileDashboardDrills();
    const [allTasks, allDrills] = await Promise.all([
        queryDashboardTasks(opts),
        queryDashboardDrills(opts),
    ]);
    return computeComplianceMetrics(allTasks, allDrills, opts);
}
export async function buildDashboardCrewSection(opts) {
    const scope = crewScopeFromDashboard(opts);
    const [totalCrew, crewOnboardedInPeriod] = await Promise.all([
        countCrewInScope(scope),
        countCrewCreatedInScope({
            ...scope,
            periodFrom: opts.periodFrom,
            periodTo: opts.periodTo,
        }),
    ]);
    return {
        totalCrew,
        crewOnboardedInPeriod,
        period: { from: opts.periodFrom.toISOString(), to: opts.periodTo.toISOString() },
    };
}
export async function buildWeeklyComplianceTrend(opts) {
    await reconcileDashboardDrills();
    const [tasks, drills] = await Promise.all([
        queryDashboardTasks(opts),
        queryDashboardDrills(opts),
    ]);
    const anchor = opts.anchorTo ?? opts.periodTo;
    const msWeek = 7 * 24 * 60 * 60 * 1000;
    const points = [];
    for (let i = opts.weeks - 1; i >= 0; i--) {
        const weekEnd = new Date(anchor.getTime() - i * msWeek);
        const weekStart = new Date(weekEnd.getTime() - msWeek);
        const window = { from: weekStart, to: weekEnd };
        const m = completedMaintenancePercent(tasks, window);
        const d = drillParticipationPercent(drills, window);
        const o = weightedOverall(m, d, env.complianceWeights.maintenance, env.complianceWeights.drills);
        points.push({
            periodFrom: weekStart.toISOString(),
            periodTo: weekEnd.toISOString(),
            completedMaintenancePercent: m,
            drillParticipationPercent: d,
            overallWeightedPercent: o,
        });
    }
    return { points };
}
export async function buildDashboard(opts) {
    await reconcileDashboardDrills();
    const maintFilters = opts.shipId ? { shipId: opts.shipId } : opts.shipIds?.length ? { shipIds: opts.shipIds } : {};
    const drillFilters = opts.shipId ? { shipId: opts.shipId } : opts.shipIds?.length ? { shipIds: opts.shipIds } : {};
    const maintResult = await maintenanceRepository.queryMaintenanceTasks(maintFilters);
    const allTasks = maintResult.items;
    const drillResult = await drillRepository.queryScheduledDrills(drillFilters);
    const allDrills = drillResult.items;
    const window = { from: opts.periodFrom, to: opts.periodTo };
    const now = new Date();
    const compliance = computeComplianceMetrics(allTasks, allDrills, opts);
    return {
        maintenance: computeMaintenanceSection(allTasks, window, now),
        drills: computeDrillsSection(allDrills, now),
        compliance,
    };
}
