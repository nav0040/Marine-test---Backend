import type { UserRole } from "./types.js";

/** Authenticated principal shape shared by HTTP layer and use cases. */
export interface FleetPrincipal {
  id: string;
  role: UserRole;
  shipIds: string[];
}

export function canAccessShip(user: FleetPrincipal, shipId: string): boolean {
  if (user.role === "ADMIN" || user.role === "COMPLIANCE_VIEWER") return true;
  return user.shipIds.includes(shipId);
}
