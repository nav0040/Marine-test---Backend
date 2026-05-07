export function mapMaintenanceTask(doc) {
    return {
        id: doc._id.toString(),
        shipId: doc.shipId.toString(),
        title: doc.title,
        description: doc.description ?? "",
        dueDate: doc.dueDate,
        status: doc.status,
        assignedUserIds: doc.assignedUserIds.map((id) => id.toString()),
        notes: doc.notes.map((n) => ({
            text: n.text,
            authorId: n.authorId.toString(),
            createdAt: n.createdAt,
        })),
        completedAt: doc.completedAt ?? undefined,
        createdAt: doc.createdAt,
    };
}
export function mapScheduledDrill(doc) {
    return {
        id: doc._id.toString(),
        shipId: doc.shipId.toString(),
        drillType: doc.drillType,
        scheduledAt: doc.scheduledAt,
        complianceWindowEndsAt: doc.complianceWindowEndsAt,
        status: doc.status,
        attendance: doc.attendance.map((a) => ({
            userId: a.userId.toString(),
            attended: a.attended,
        })),
        expectedParticipants: doc.expectedParticipants,
        completedAt: doc.completedAt ?? undefined,
        createdAt: doc.createdAt,
    };
}
