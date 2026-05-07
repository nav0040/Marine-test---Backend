import type { UserRole } from "../domain/types.js";
export type InAppNotificationDto = {
    id: string;
    kind: "MAINTENANCE_OVERDUE" | "DRILL_UPCOMING";
    severity: "warning" | "info";
    title: string;
    detail: string;
    createdAt: string;
};
/** Deduped overdue tasks + drills starting within alert horizon (server-generated “notifications”). */
export declare function buildInAppNotifications(input: {
    role: UserRole;
    shipIds: string[];
    userId: string;
}): Promise<{
    items: InAppNotificationDto[];
}>;
