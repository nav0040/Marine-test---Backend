import { listInAppNotificationDtos, syncInAppNotificationsForPrincipal, } from "./repositories/inAppNotificationRepository.js";
/**
 * In-app notifications are **materialized in MongoDB** (`InAppNotification`):
 * each list run syncs from live maintenance + drill data (prune + upsert), then returns stored rows.
 * Read/unread is stored on each document (`read`), not on the user.
 */
export async function getInAppNotificationsForUser(user) {
    await syncInAppNotificationsForPrincipal(user);
    return listInAppNotificationDtos(user.id);
}
