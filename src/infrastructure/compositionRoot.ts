import { auditRepository } from "../application/repositories/auditRepository.js";
import { drillRepository } from "../application/repositories/drillRepository.js";
import { maintenanceRepository } from "../application/repositories/maintenanceRepository.js";
import { shipRepository } from "../application/repositories/shipRepository.js";
import { userRepository } from "../application/repositories/userRepository.js";
import { AuditLogUseCase } from "../application/useCases/audit/AuditLogUseCase.js";
import { AuthenticationUseCase } from "../application/useCases/auth/AuthenticationUseCase.js";
import { DashboardUseCase } from "../application/useCases/dashboard/DashboardUseCase.js";
import { DrillManagementUseCase } from "../application/useCases/drills/DrillManagementUseCase.js";
import { MaintenanceManagementUseCase } from "../application/useCases/maintenance/MaintenanceManagementUseCase.js";
import { NotificationUseCase } from "../application/useCases/notifications/NotificationUseCase.js";
import { ShipManagementUseCase } from "../application/useCases/ships/ShipManagementUseCase.js";
import { UserManagementUseCase } from "../application/useCases/users/UserManagementUseCase.js";
import { AuditLogController } from "../application/controllers/AuditLogController.js";
import { AuthenticationController } from "../application/controllers/AuthenticationController.js";
import { DashboardController } from "../application/controllers/DashboardController.js";
import { DrillManagementController } from "../application/controllers/DrillManagementController.js";
import { MaintenanceManagementController } from "../application/controllers/MaintenanceManagementController.js";
import { NotificationController } from "../application/controllers/NotificationController.js";
import { ShipManagementController } from "../application/controllers/ShipManagementController.js";
import { UserManagementController } from "../application/controllers/UserManagementController.js";

export const authenticationController = new AuthenticationController(
  new AuthenticationUseCase(userRepository)
);

export const shipManagementController = new ShipManagementController(
  new ShipManagementUseCase(shipRepository)
);

export const maintenanceManagementController = new MaintenanceManagementController(
  new MaintenanceManagementUseCase(maintenanceRepository)
);

export const drillManagementController = new DrillManagementController(
  new DrillManagementUseCase(drillRepository)
);

export const dashboardController = new DashboardController(new DashboardUseCase());

export const userManagementController = new UserManagementController(
  new UserManagementUseCase(userRepository, shipRepository)
);

export const notificationController = new NotificationController(new NotificationUseCase());

export const auditLogController = new AuditLogController(new AuditLogUseCase(auditRepository));
