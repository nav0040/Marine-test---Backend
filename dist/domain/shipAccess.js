export function canAccessShip(user, shipId) {
    if (user.role === "ADMIN" || user.role === "COMPLIANCE_VIEWER")
        return true;
    return user.shipIds.includes(shipId);
}
