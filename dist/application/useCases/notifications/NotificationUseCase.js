import { listInAppNotificationDtos, markAllInAppNotificationsRead, markInAppNotificationsRead, markInAppNotificationsUnread, syncInAppNotificationsForPrincipal, } from "../../repositories/inAppNotificationRepository.js";
export class NotificationUseCase {
    async listForUser(user) {
        await syncInAppNotificationsForPrincipal(user);
        return listInAppNotificationDtos(user.id);
    }
    async markRead(user, ids) {
        await markInAppNotificationsRead(user.id, ids);
    }
    async markUnread(user, ids) {
        await markInAppNotificationsUnread(user.id, ids);
    }
    async markAllRead(user) {
        await markAllInAppNotificationsRead(user.id);
    }
}
