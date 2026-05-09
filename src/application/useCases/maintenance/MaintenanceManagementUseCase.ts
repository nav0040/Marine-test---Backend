import { recordAuditAndEmit } from "../../domainEvents.js";
import type { MaintenanceFilters, MaintenanceRepositoryPort } from "../../repositoryTypes.js";
import { AppError } from "../../../domain/AppError.js";
import { canAccessShip } from "../../../domain/shipAccess.js";
import type { FleetPrincipal } from "../../../domain/shipAccess.js";
import type { MaintenanceTaskProps, UserRole } from "../../../domain/types.js";
import { clampLimit, clampPage } from "../../../infrastructure/listPagination.js";

function snapshotTask(t: MaintenanceTaskProps) {
  return {
    title: t.title,
    description: t.description,
    dueDate: t.dueDate.toISOString(),
    status: t.status,
    assignedUserIds: [...t.assignedUserIds],
  };
}

function assertMaintenanceStatusTransition(
  prev: MaintenanceTaskProps["status"],
  next: MaintenanceTaskProps["status"],
  role: UserRole
): void {
  if (prev === next) return;
  if (prev === "COMPLETED" && role !== "ADMIN") {
    throw new AppError(400, "Reopening or changing a completed task requires an administrator", {
      error: "Reopening or changing a completed task requires an administrator",
    });
  }
  const allowed =
    (prev === "PENDING" && (next === "IN_PROGRESS" || next === "COMPLETED")) ||
    (prev === "IN_PROGRESS" && (next === "COMPLETED" || next === "PENDING")) ||
    (prev === "COMPLETED" && (next === "IN_PROGRESS" || next === "PENDING"));
  if (!allowed) {
    throw new AppError(400, `Invalid maintenance status transition (${prev} → ${next})`, {
      error: `Invalid maintenance status transition (${prev} → ${next})`,
    });
  }
}

export type MaintenanceListQuery = {
  shipId?: string;
  status?: "PENDING" | "IN_PROGRESS" | "COMPLETED";
  dueFrom?: string;
  dueTo?: string;
  page?: number;
  limit?: number;
};

export class MaintenanceManagementUseCase {
  constructor(private readonly maintenance: MaintenanceRepositoryPort) {}

  async listTasks(user: FleetPrincipal, q: MaintenanceListQuery) {
    const filters: MaintenanceFilters = {};
    if (user.role === "CREW") {
      filters.shipIds = user.shipIds;
      filters.assignedUserId = user.id;
    }
    if (q.shipId) {
      if (!canAccessShip(user, q.shipId)) {
        throw new AppError(403, "Cannot access this ship", { error: "Cannot access this ship" });
      }
      if (user.role === "CREW") {
        filters.shipId = q.shipId;
        filters.shipIds = undefined;
      } else {
        filters.shipId = q.shipId;
      }
    }
    if (q.status) filters.status = q.status;
    if (q.dueFrom) filters.dueFrom = new Date(q.dueFrom);
    if (q.dueTo) filters.dueTo = new Date(q.dueTo);

    const page = clampPage(q.page);
    const limit = clampLimit(q.limit);
    const result = await this.maintenance.queryMaintenanceTasks(filters, { page, limit });

    return {
      tasks: result.items.map((t: MaintenanceTaskProps) => ({
        id: t.id,
        shipId: t.shipId,
        title: t.title,
        description: t.description,
        dueDate: t.dueDate.toISOString(),
        status: t.status,
        assignedUserIds: t.assignedUserIds,
        completedAt: t.completedAt?.toISOString() ?? null,
        notes: t.notes.map((n) => ({
          text: n.text,
          authorId: n.authorId,
          createdAt: n.createdAt.toISOString(),
        })),
      })),
      total: result.total,
      page: result.page ?? page,
      pageSize: result.pageSize ?? limit,
    };
  }

  async createTask(
    user: FleetPrincipal,
    body: {
      shipId: string;
      title: string;
      description?: string;
      dueDate: string;
      assignedUserIds?: string[];
    }
  ) {
    if (user.role !== "ADMIN") {
      throw new AppError(403, "Only administrators can create maintenance tasks", {
        error: "Only administrators can create maintenance tasks",
      });
    }
    if (!canAccessShip(user, body.shipId)) {
      throw new AppError(403, "Cannot assign to this ship", { error: "Cannot assign to this ship" });
    }
    const task = await this.maintenance.createMaintenanceTask({
      shipId: body.shipId,
      title: body.title,
      description: body.description ?? "",
      dueDate: new Date(body.dueDate),
      createdById: user.id,
      assignedUserIds: body.assignedUserIds,
    });
    await recordAuditAndEmit({
      actorId: user.id,
      action: "MAINTENANCE_CREATED",
      entityType: "MaintenanceTask",
      entityId: task.id,
      summary: `Created maintenance: ${task.title}`,
      metadata: { shipId: task.shipId },
    });
    return task;
  }

  async updateTask(
    user: FleetPrincipal,
    id: string,
    body: {
      title?: string;
      description?: string;
      dueDate?: string;
      status?: "PENDING" | "IN_PROGRESS" | "COMPLETED";
      assignedUserIds?: string[];
    }
  ) {
    const existing = await this.maintenance.findMaintenanceTaskById(id);
    if (!existing) {
      throw new AppError(404, "Not found", { error: "Not found" });
    }
    if (!canAccessShip(user, existing.shipId)) {
      throw new AppError(403, "Forbidden", { error: "Forbidden" });
    }
    if (user.role === "CREW") {
      if (!existing.assignedUserIds.includes(user.id)) {
        throw new AppError(403, "Not assigned to this task", { error: "Not assigned to this task" });
      }
      if (body.assignedUserIds || body.title || body.dueDate) {
        throw new AppError(
          403,
          "Crew cannot change assignment or schedule fields",
          { error: "Crew cannot change assignment or schedule fields" }
        );
      }
    }

    if (body.status !== undefined) {
      assertMaintenanceStatusTransition(existing.status, body.status, user.role);
    }

    const beforeSnap = snapshotTask(existing);
    const updated = await this.maintenance.updateMaintenanceTask(id, {
      ...body,
      dueDate: body.dueDate ? new Date(body.dueDate) : undefined,
    });
    if (!updated) {
      throw new AppError(404, "Not found", { error: "Not found" });
    }
    await recordAuditAndEmit({
      actorId: user.id,
      action: "MAINTENANCE_UPDATED",
      entityType: "MaintenanceTask",
      entityId: updated.id,
      summary: `Updated maintenance: ${updated.title}`,
      diff: { before: beforeSnap, after: snapshotTask(updated) },
      metadata: { shipId: updated.shipId },
    });
    return updated;
  }

  async addNote(user: FleetPrincipal, id: string, text: string) {
    const existing = await this.maintenance.findMaintenanceTaskById(id);
    if (!existing) {
      throw new AppError(404, "Not found", { error: "Not found" });
    }
    if (!canAccessShip(user, existing.shipId)) {
      throw new AppError(403, "Forbidden", { error: "Forbidden" });
    }
    if (user.role === "CREW" && !existing.assignedUserIds.includes(user.id)) {
      throw new AppError(403, "Not assigned to this task", { error: "Not assigned to this task" });
    }
    const task = await this.maintenance.pushMaintenanceNote(id, text, user.id);
    await recordAuditAndEmit({
      actorId: user.id,
      action: "MAINTENANCE_NOTE_ADDED",
      entityType: "MaintenanceTask",
      entityId: id,
      summary: "Note added",
      metadata: { shipId: existing.shipId, preview: text.slice(0, 120) },
    });
    return task;
  }
}
