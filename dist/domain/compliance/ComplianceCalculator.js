function endOfUtcDay(d) {
    const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 23, 59, 59, 999));
    return x;
}
export function isMaintenanceCompletedOnTime(task) {
    if (task.status !== "COMPLETED" || !task.completedAt)
        return false;
    const dueEnd = endOfUtcDay(task.dueDate);
    return task.completedAt.getTime() <= dueEnd.getTime();
}
export function isMaintenanceOverdue(task, now = new Date()) {
    if (task.status === "COMPLETED")
        return false;
    const dueEnd = endOfUtcDay(task.dueDate);
    return now.getTime() > dueEnd.getTime();
}
export function isDrillMissed(drill, now = new Date()) {
    if (drill.status === "COMPLETED" || drill.status === "CANCELLED")
        return false;
    return now.getTime() > drill.complianceWindowEndsAt.getTime();
}
export function completedMaintenancePercent(tasks, window) {
    const dueInWindow = tasks.filter((t) => {
        const due = t.dueDate;
        return due >= window.from && due <= window.to;
    });
    if (dueInWindow.length === 0)
        return null;
    const onTime = dueInWindow.filter((t) => isMaintenanceCompletedOnTime(t)).length;
    return Math.round((onTime / dueInWindow.length) * 10000) / 100;
}
export function drillParticipationPercent(drills, window) {
    const completedInWindow = drills.filter((d) => {
        if (d.status !== "COMPLETED" || !d.completedAt)
            return false;
        return d.completedAt >= window.from && d.completedAt <= window.to;
    });
    if (completedInWindow.length === 0)
        return null;
    let expectedTotal = 0;
    let attendedTotal = 0;
    for (const d of completedInWindow) {
        expectedTotal += Math.max(1, d.expectedParticipants);
        attendedTotal += d.attendance.filter((a) => a.attended).length;
    }
    if (expectedTotal === 0)
        return null;
    return Math.round((attendedTotal / expectedTotal) * 10000) / 100;
}
export function weightedOverall(maintenancePct, drillPct, wM, wD) {
    if (maintenancePct === null && drillPct === null)
        return null;
    if (maintenancePct === null)
        return drillPct;
    if (drillPct === null)
        return maintenancePct;
    return Math.round((wM * maintenancePct + wD * drillPct) * 100) / 100;
}
