import type { FleetPrincipal } from "../../../domain/shipAccess.js";
import {
  listInAppNotificationDtos,
  markAllInAppNotificationsRead,
  markInAppNotificationsRead,
  markInAppNotificationsUnread,
  syncInAppNotificationsForPrincipal,
} from "../../repositories/inAppNotificationRepository.js";

export class NotificationUseCase {
  async listForUser(user: FleetPrincipal) {
    await syncInAppNotificationsForPrincipal(user);
    return listInAppNotificationDtos(user.id);
  }

  async markRead(user: FleetPrincipal, ids: string[]) {
    await markInAppNotificationsRead(user.id, ids);
  }

  async markUnread(user: FleetPrincipal, ids: string[]) {
    await markInAppNotificationsUnread(user.id, ids);
  }

  async markAllRead(user: FleetPrincipal) {
    await markAllInAppNotificationsRead(user.id);
  }
}
