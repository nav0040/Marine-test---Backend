/**
 * Repository contracts (interfaces) + shared audit/list shapes used by use cases.
 * Implementations live under `application/repositories/`.
 */
import type { MaintenanceTaskProps, ScheduledDrillProps, UserRole } from "../domain/types.js";

export type AuditDiff = {
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
};

export interface Paginated<T> {
  items: T[];
  total: number;
  page?: number;
  pageSize?: number;
}

export interface MaintenanceFilters {
  shipId?: string;
  shipIds?: string[];
  status?: MaintenanceTaskProps["status"];
  dueFrom?: Date;
  dueTo?: Date;
  /** When set, only tasks where this user is assignee (Mongo array contains). */
  assignedUserId?: string;
}

export interface DrillFilters {
  shipId?: string;
  shipIds?: string[];
  scheduledFrom?: Date;
  scheduledTo?: Date;
  /** Exclude cancelled drills from listings when true */
  excludeCancelled?: boolean;
}

export interface ShipRepositoryPort {
  listShips(): Promise<{ id: string; name: string; code: string }[]>;
  listShipsPaginated(
    page: number,
    limit: number
  ): Promise<{
    ships: { id: string; name: string; code: string }[];
    total: number;
    page: number;
    limit: number;
  }>;
  createShip(name: string, code: string): Promise<{ id: string; name: string; code: string }>;
  updateShip(
    id: string,
    patch: { name?: string; code?: string }
  ): Promise<{ id: string; name: string; code: string } | null>;
  deleteShip(id: string): Promise<"ok" | "not_found" | "in_use">;
  findUsersForAssignment(shipId?: string): Promise<
    {
      id: string;
      name: string;
      email: string;
      shipIds: string[];
      createdAt: string;
    }[]
  >;
  assertShipIdsExist(shipIds: string[]): Promise<boolean>;
}

/** Minimal Mongoose lean shapes used by application use cases. */
export interface UserLeanAuth {
  _id: { toString(): string };
  email: string;
  name: string;
  role: UserRole;
  passwordHash: string;
  shipIds?: { toString(): string }[];
  isActive?: boolean;
}

export interface UserLeanProfile {
  _id: { toString(): string };
  email: string;
  name: string;
  role: UserRole;
  shipIds?: { toString(): string }[];
  isActive?: boolean;
}

export interface UserCreated {
  _id: { toString(): string };
  email: string;
  name: string;
}

export interface UserRepositoryPort {
  findUserByEmail(email: string): Promise<UserLeanAuth | null>;
  findUserById(id: string): Promise<UserLeanProfile | null>;
  createUser(input: {
    email: string;
    password: string;
    name: string;
    role: UserRole;
    shipIds?: string[];
  }): Promise<UserCreated>;
  listCrewPaginated(params: {
    shipId?: string;
    page: number;
    pageSize: number;
    search?: string;
    scope?: "active" | "inactive" | "all";
  }): Promise<{
    crew: {
      id: string;
      name: string;
      email: string;
      shipIds: string[];
      createdAt: string;
      status: "ACTIVE" | "REMOVED";
    }[];
    total: number;
    summary: { activeTotal: number; removedTotal: number };
  }>;
  softDeactivateCrewById(
    id: string
  ): Promise<
    | { ok: true; email: string }
    | { ok: false; reason: "NOT_FOUND" | "NOT_CREW" | "ALREADY_INACTIVE" }
  >;
}

export interface MaintenanceRepositoryPort {
  queryMaintenanceTasks(
    filters: MaintenanceFilters,
    pagination?: { page: number; limit: number }
  ): Promise<Paginated<MaintenanceTaskProps>>;
  findMaintenanceTaskById(id: string): Promise<MaintenanceTaskProps | null>;
  createMaintenanceTask(data: {
    shipId: string;
    title: string;
    description: string;
    dueDate: Date;
    createdById: string;
    assignedUserIds?: string[];
  }): Promise<MaintenanceTaskProps>;
  updateMaintenanceTask(
    id: string,
    patch: {
      title?: string;
      description?: string;
      dueDate?: Date;
      status?: MaintenanceTaskProps["status"];
      assignedUserIds?: string[];
    },
    completedAtPolicy?: "auto" | "preserve"
  ): Promise<MaintenanceTaskProps | null>;
  pushMaintenanceNote(taskId: string, text: string, authorId: string): Promise<MaintenanceTaskProps | null>;
}

export interface DrillRepositoryPort {
  reconcileMissedDrills(now?: Date): Promise<number>;
  queryScheduledDrills(
    filters: DrillFilters,
    pagination?: { page: number; limit: number }
  ): Promise<Paginated<ScheduledDrillProps>>;
  findDrillById(id: string): Promise<ScheduledDrillProps | null>;
  createScheduledDrill(data: {
    shipId: string;
    drillType: string;
    scheduledAt: Date;
    complianceWindowEndsAt: Date;
    expectedParticipants: number;
    createdById: string;
  }): Promise<ScheduledDrillProps>;
  setDrillAttendance(id: string, rows: { userId: string; attended: boolean }[]): Promise<ScheduledDrillProps | null>;
  completeScheduledDrill(id: string): Promise<ScheduledDrillProps | null>;
  cancelScheduledDrill(id: string): Promise<ScheduledDrillProps | null>;
}

export type AuditListFilters = {
  entityType?: string;
  entityId?: string;
};

export type AuditListRow = {
  id: string;
  at: string;
  actorId: string | undefined;
  action: string;
  entityType: string;
  entityId: string;
  summary: string | undefined;
  diff: AuditDiff | undefined;
  metadata: Record<string, unknown> | undefined;
};

export interface AuditRepositoryPort {
  listPaged(
    filters: AuditListFilters,
    page: number,
    pageSize: number
  ): Promise<{ entries: AuditListRow[]; total: number }>;
}
