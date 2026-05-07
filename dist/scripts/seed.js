/**
 * Seeds MongoDB with demo ships, admin & crew users, sample maintenance tasks, drills, and audit log rows.
 * Crew demo emails/passwords: docs/CREW_DEMO_CREDENTIALS.md
 * Run: npm run seed (from backend/, MongoDB must be running)
 */
import dotenv from "dotenv";
dotenv.config();
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { env } from "../config/env.js";
import { ShipModel } from "../infrastructure/persistence/models/ShipModel.js";
import { UserModel } from "../infrastructure/persistence/models/UserModel.js";
import { MaintenanceTaskModel } from "../infrastructure/persistence/models/MaintenanceTaskModel.js";
import { ScheduledDrillModel } from "../infrastructure/persistence/models/ScheduledDrillModel.js";
import { AuditLogModel } from "../infrastructure/persistence/models/AuditLogModel.js";
function addDays(base, days) {
    const d = new Date(base);
    d.setUTCDate(d.getUTCDate() + days);
    d.setUTCHours(12, 0, 0, 0);
    return d;
}
function addHours(base, hours) {
    return new Date(base.getTime() + hours * 3600000);
}
function drillWindowEnd(scheduledAt) {
    return new Date(scheduledAt.getTime() + env.drillComplianceWindowHours * 3600000);
}
async function seed() {
    await mongoose.connect(env.mongoUri);
    await Promise.all([
        ShipModel.deleteMany({}),
        UserModel.deleteMany({}),
        MaintenanceTaskModel.deleteMany({}),
        ScheduledDrillModel.deleteMany({}),
        AuditLogModel.deleteMany({}),
    ]);
    const s1 = await ShipModel.create({ name: "MV Atlantic Runner", code: "MAR-001" });
    const s2 = await ShipModel.create({ name: "MV Pacific Guardian", code: "MAR-002" });
    const s3 = await ShipModel.create({ name: "MV Baltic Trader", code: "MAR-003" });
    const adminHash = await bcrypt.hash("admin123", 10);
    const crewHash = await bcrypt.hash("crew123", 10);
    const admin = await UserModel.create({
        email: "admin@marine.local",
        passwordHash: adminHash,
        role: "ADMIN",
        name: "Fleet Admin",
        shipIds: [],
    });
    const crew = await UserModel.create({
        email: "crew@marine.local",
        passwordHash: crewHash,
        role: "CREW",
        name: "Alex Sailor",
        shipIds: [s1._id],
    });
    const crew2 = await UserModel.create({
        email: "crew2@marine.local",
        passwordHash: crewHash,
        role: "CREW",
        name: "Jordan Mate",
        shipIds: [s2._id],
    });
    const crew3 = await UserModel.create({
        email: "crew3@marine.local",
        passwordHash: crewHash,
        role: "CREW",
        name: "Sam Rivera",
        shipIds: [s1._id],
    });
    const crew4 = await UserModel.create({
        email: "crew4@marine.local",
        passwordHash: crewHash,
        role: "CREW",
        name: "Priya Nair",
        shipIds: [s1._id],
    });
    const crew5 = await UserModel.create({
        email: "crew5@marine.local",
        passwordHash: crewHash,
        role: "CREW",
        name: "Chris Okonkwo",
        shipIds: [s2._id],
    });
    const crew6 = await UserModel.create({
        email: "crew6@marine.local",
        passwordHash: crewHash,
        role: "CREW",
        name: "Elena Vogt",
        shipIds: [s2._id],
    });
    const crew7 = await UserModel.create({
        email: "crew7@marine.local",
        passwordHash: crewHash,
        role: "CREW",
        name: "Morgan Lee",
        shipIds: [s3._id],
    });
    /** Crew with access to two vessels (e.g. fleet technician). */
    const crewDual = await UserModel.create({
        email: "crew.dual@marine.local",
        passwordHash: crewHash,
        role: "CREW",
        name: "Taylor Kim",
        shipIds: [s1._id, s2._id],
    });
    const complianceHash = await bcrypt.hash("compliance123", 10);
    await UserModel.create({
        email: "compliance@marine.local",
        passwordHash: complianceHash,
        role: "COMPLIANCE_VIEWER",
        name: "Compliance Reader",
        shipIds: [],
    });
    const now = new Date();
    const maintenancePayload = [
        // —— MV Atlantic Runner (s1)
        {
            shipId: s1._id,
            title: "Engine room bilge pump inspection",
            description: "Weekly checklist per SMS.",
            dueDate: addDays(now, 3),
            status: "PENDING",
            assignedUserIds: [crew._id],
            notes: [],
            createdById: admin._id,
        },
        {
            shipId: s1._id,
            title: "Fire extinguisher pressure verification",
            description: "All decks — spot checks.",
            dueDate: addDays(now, -2),
            status: "IN_PROGRESS",
            assignedUserIds: [crew3._id],
            notes: [],
            createdById: admin._id,
        },
        {
            shipId: s1._id,
            title: "Steering gear hydraulic oil sampling",
            description: "Send sample to shore lab.",
            dueDate: addDays(now, 7),
            status: "PENDING",
            assignedUserIds: [crew4._id],
            notes: [],
            createdById: admin._id,
        },
        {
            shipId: s1._id,
            title: "ECDIS ENC update & route audit",
            description: "Apply weekly corrections.",
            dueDate: addDays(now, 1),
            status: "IN_PROGRESS",
            assignedUserIds: [crew._id, crew3._id],
            notes: [],
            createdById: admin._id,
        },
        {
            shipId: s1._id,
            title: "Emergency generator load test",
            description: "Monthly — log kW and duration.",
            dueDate: addDays(now, -5),
            status: "PENDING",
            assignedUserIds: [crewDual._id],
            notes: [],
            createdById: admin._id,
        },
        {
            shipId: s1._id,
            title: "Cargo hold ventilation fan belts",
            description: "Hold 2 — replace if cracked.",
            dueDate: addDays(now, 14),
            status: "PENDING",
            assignedUserIds: [crew._id],
            notes: [],
            createdById: admin._id,
        },
        {
            shipId: s1._id,
            title: "GMDSS radio daily test (logbook)",
            description: "MF/HF and VHF DSC.",
            dueDate: addDays(now, -1),
            status: "PENDING",
            assignedUserIds: [crew4._id],
            notes: [],
            createdById: admin._id,
        },
        {
            shipId: s1._id,
            title: "Ballast water treatment filter clean",
            description: "Per manufacturer interval.",
            dueDate: addDays(now, 4),
            status: "PENDING",
            assignedUserIds: [crew3._id],
            notes: [],
            createdById: admin._id,
        },
        {
            shipId: s1._id,
            title: "Completed: mooring winch brake inspection",
            description: "Closed last week.",
            dueDate: addDays(now, -10),
            status: "COMPLETED",
            completedAt: addDays(now, -4),
            assignedUserIds: [crew._id],
            notes: [],
            createdById: admin._id,
        },
        {
            shipId: s1._id,
            title: "Completed: life raft annual service tag",
            description: "Shore service stamp recorded.",
            dueDate: addDays(now, -18),
            status: "COMPLETED",
            completedAt: addDays(now, -11),
            assignedUserIds: [crew4._id],
            notes: [],
            createdById: admin._id,
        },
        {
            shipId: s1._id,
            title: "Completed: main engine LO cooler temp sensor",
            description: "Replaced sensor — within period.",
            dueDate: addDays(now, -22),
            status: "COMPLETED",
            completedAt: addDays(now, -15),
            assignedUserIds: [crewDual._id],
            notes: [],
            createdById: admin._id,
        },
        {
            shipId: s1._id,
            title: "Bridge navigation light bulb inventory",
            description: "Spares cabinet — no assignee yet.",
            dueDate: addDays(now, 6),
            status: "PENDING",
            assignedUserIds: [],
            notes: [],
            createdById: admin._id,
        },
        {
            shipId: s1._id,
            title: "Fresh water generator salinity alarm test",
            description: "Quarterly — log trip values.",
            dueDate: addDays(now, 8),
            status: "PENDING",
            assignedUserIds: [crew3._id, crew4._id],
            notes: [],
            createdById: admin._id,
        },
        {
            shipId: s1._id,
            title: "Rescue boat engine weekly run",
            description: "Port rescue boat — 10 min at load.",
            dueDate: addDays(now, -4),
            status: "IN_PROGRESS",
            assignedUserIds: [crew._id],
            notes: [],
            createdById: admin._id,
        },
        {
            shipId: s1._id,
            title: "Completed: gyrocompass repeaters alignment",
            description: "Bridge & aft conning.",
            dueDate: addDays(now, -40),
            status: "COMPLETED",
            completedAt: addDays(now, -38),
            assignedUserIds: [crew4._id],
            notes: [],
            createdById: admin._id,
        },
        // —— MV Pacific Guardian (s2)
        {
            shipId: s2._id,
            title: "Lifeboat release gear lubrication",
            description: "Starboard lifeboat.",
            dueDate: addDays(now, 3),
            status: "PENDING",
            assignedUserIds: [crew2._id],
            notes: [],
            createdById: admin._id,
        },
        {
            shipId: s2._id,
            title: "Scupper and freeing port clear",
            description: "After heavy weather.",
            dueDate: addDays(now, -3),
            status: "IN_PROGRESS",
            assignedUserIds: [crew5._id],
            notes: [],
            createdById: admin._id,
        },
        {
            shipId: s2._id,
            title: "Anchor windlass brake adjustment",
            description: "Port anchor.",
            dueDate: addDays(now, 5),
            status: "PENDING",
            assignedUserIds: [crew6._id],
            notes: [],
            createdById: admin._id,
        },
        {
            shipId: s2._id,
            title: "Completed: CO2 room weight verification",
            description: "Annual check.",
            dueDate: addDays(now, -30),
            status: "COMPLETED",
            completedAt: addDays(now, -8),
            assignedUserIds: [crew2._id],
            notes: [],
            createdById: admin._id,
        },
        {
            shipId: s2._id,
            title: "Completed: oily water separator log review",
            description: "ORB entries cross-checked.",
            dueDate: addDays(now, -12),
            status: "COMPLETED",
            completedAt: addDays(now, -6),
            assignedUserIds: [crew5._id],
            notes: [],
            createdById: admin._id,
        },
        {
            shipId: s2._id,
            title: "Cargo crane slew bearing grease",
            description: "Heavy lift prep.",
            dueDate: addDays(now, 10),
            status: "PENDING",
            assignedUserIds: [],
            notes: [],
            createdById: admin._id,
        },
        {
            shipId: s2._id,
            title: "Hospital locker medical chest expiry sweep",
            description: "Flag expired items.",
            dueDate: addDays(now, -7),
            status: "PENDING",
            assignedUserIds: [crew6._id],
            notes: [],
            createdById: admin._id,
        },
        {
            shipId: s2._id,
            title: "Main air compressor intercooler drain",
            description: "Daily rounds — log condensate.",
            dueDate: addDays(now, 2),
            status: "IN_PROGRESS",
            assignedUserIds: [crewDual._id],
            notes: [],
            createdById: admin._id,
        },
        {
            shipId: s2._id,
            title: "Deck crane limit switch function test",
            description: "Hoist & luff — document trip points.",
            dueDate: addDays(now, 11),
            status: "PENDING",
            assignedUserIds: [crew2._id, crew5._id],
            notes: [],
            createdById: admin._id,
        },
        {
            shipId: s2._id,
            title: "Completed: EPIRB shore battery exchange",
            description: "HRU date updated in SMS.",
            dueDate: addDays(now, -55),
            status: "COMPLETED",
            completedAt: addDays(now, -52),
            assignedUserIds: [crew6._id],
            notes: [],
            createdById: admin._id,
        },
        {
            shipId: s2._id,
            title: "PPE locker inspection — engine dept",
            description: "Helmets, harnesses, gloves.",
            dueDate: addDays(now, 9),
            status: "PENDING",
            assignedUserIds: [crew5._id],
            notes: [],
            createdById: admin._id,
        },
        // —— MV Baltic Trader (s3)
        {
            shipId: s3._id,
            title: "Hull cathodic protection reference cell reading",
            description: "Monthly — port & starboard.",
            dueDate: addDays(now, 1),
            status: "PENDING",
            assignedUserIds: [crew7._id],
            notes: [],
            createdById: admin._id,
        },
        {
            shipId: s3._id,
            title: "Reefer plant alarm simulation drill prep",
            description: "Check alarm routing to bridge.",
            dueDate: addDays(now, 4),
            status: "IN_PROGRESS",
            assignedUserIds: [crew7._id],
            notes: [],
            createdById: admin._id,
        },
        {
            shipId: s3._id,
            title: "Lashing computer software update",
            description: "Vendor patch — verify load cases.",
            dueDate: addDays(now, 12),
            status: "PENDING",
            assignedUserIds: [],
            notes: [],
            createdById: admin._id,
        },
        {
            shipId: s3._id,
            title: "Completed: draft survey documentation pack",
            description: "Charterer sign-off archived.",
            dueDate: addDays(now, -8),
            status: "COMPLETED",
            completedAt: addDays(now, -7),
            assignedUserIds: [crew7._id],
            notes: [],
            createdById: admin._id,
        },
        {
            shipId: s3._id,
            title: "Tween deck portable fire pump stowage lashings",
            description: "Post-operation securing.",
            dueDate: addDays(now, -1),
            status: "PENDING",
            assignedUserIds: [crew7._id],
            notes: [],
            createdById: admin._id,
        },
    ];
    const insertedMaint = await MaintenanceTaskModel.insertMany(maintenancePayload);
    const d1 = addDays(now, 5);
    const d2 = addDays(now, 2);
    const d3 = addDays(now, 9);
    const d4 = addDays(now, 12);
    const d5 = addDays(now, 18);
    const d6 = addDays(now, -10);
    const d7 = addDays(now, 7);
    const pastCompleted = addDays(now, -24);
    const pastCompletedEnd = addDays(now, -22);
    const drillPayload = [
        {
            shipId: s1._id,
            drillType: "Fire drill",
            scheduledAt: d1,
            complianceWindowEndsAt: drillWindowEnd(d1),
            status: "SCHEDULED",
            attendance: [
                { userId: crew._id, attended: false },
                { userId: crew3._id, attended: false },
                { userId: crew4._id, attended: false },
            ],
            expectedParticipants: 12,
            createdById: admin._id,
        },
        {
            shipId: s1._id,
            drillType: "Man overboard drill",
            scheduledAt: d2,
            complianceWindowEndsAt: drillWindowEnd(d2),
            status: "SCHEDULED",
            attendance: [
                { userId: crew._id, attended: false },
                { userId: crew4._id, attended: false },
            ],
            expectedParticipants: 14,
            createdById: admin._id,
        },
        {
            shipId: s1._id,
            drillType: "Abandon ship drill",
            scheduledAt: d3,
            complianceWindowEndsAt: drillWindowEnd(d3),
            status: "SCHEDULED",
            attendance: [
                { userId: crew._id, attended: false },
                { userId: crew3._id, attended: false },
            ],
            expectedParticipants: 18,
            createdById: admin._id,
        },
        {
            shipId: s1._id,
            drillType: "Oil spill response table-top",
            scheduledAt: d4,
            complianceWindowEndsAt: drillWindowEnd(d4),
            status: "SCHEDULED",
            attendance: [],
            expectedParticipants: 10,
            createdById: admin._id,
        },
        {
            shipId: s1._id,
            drillType: "Enclosed space rescue drill",
            scheduledAt: d5,
            complianceWindowEndsAt: drillWindowEnd(d5),
            status: "SCHEDULED",
            attendance: [{ userId: crewDual._id, attended: false }],
            expectedParticipants: 8,
            createdById: admin._id,
        },
        {
            shipId: s1._id,
            drillType: "Security drill (ISPS)",
            scheduledAt: pastCompleted,
            complianceWindowEndsAt: drillWindowEnd(pastCompleted),
            status: "COMPLETED",
            completedAt: pastCompletedEnd,
            attendance: [
                { userId: crew._id, attended: true },
                { userId: crew3._id, attended: true },
            ],
            expectedParticipants: 11,
            createdById: admin._id,
        },
        {
            shipId: s2._id,
            drillType: "Evacuation drill",
            scheduledAt: d6,
            complianceWindowEndsAt: drillWindowEnd(d6),
            status: "MISSED",
            attendance: [],
            expectedParticipants: 10,
            createdById: admin._id,
        },
        {
            shipId: s2._id,
            drillType: "Helicopter ops safety briefing",
            scheduledAt: d7,
            complianceWindowEndsAt: drillWindowEnd(d7),
            status: "SCHEDULED",
            attendance: [
                { userId: crew2._id, attended: false },
                { userId: crew5._id, attended: false },
            ],
            expectedParticipants: 9,
            createdById: admin._id,
        },
        {
            shipId: s2._id,
            drillType: "Collision mock drill",
            scheduledAt: addDays(now, 11),
            complianceWindowEndsAt: drillWindowEnd(addDays(now, 11)),
            status: "SCHEDULED",
            attendance: [{ userId: crew6._id, attended: false }],
            expectedParticipants: 12,
            createdById: admin._id,
        },
        {
            shipId: s2._id,
            drillType: "Fire drill",
            scheduledAt: addDays(now, -35),
            complianceWindowEndsAt: drillWindowEnd(addDays(now, -35)),
            status: "COMPLETED",
            completedAt: addDays(now, -34),
            attendance: [
                { userId: crew2._id, attended: true },
                { userId: crew6._id, attended: true },
            ],
            expectedParticipants: 15,
            createdById: admin._id,
        },
        {
            shipId: s2._id,
            drillType: "Flooding response drill",
            scheduledAt: addDays(now, 15),
            complianceWindowEndsAt: drillWindowEnd(addDays(now, 15)),
            status: "SCHEDULED",
            attendance: [
                { userId: crew5._id, attended: false },
                { userId: crewDual._id, attended: false },
            ],
            expectedParticipants: 13,
            createdById: admin._id,
        },
        {
            shipId: s3._id,
            drillType: "Fire drill",
            scheduledAt: addDays(now, 6),
            complianceWindowEndsAt: drillWindowEnd(addDays(now, 6)),
            status: "SCHEDULED",
            attendance: [{ userId: crew7._id, attended: false }],
            expectedParticipants: 9,
            createdById: admin._id,
        },
        {
            shipId: s3._id,
            drillType: "Cargo hold smoke detection walkdown",
            scheduledAt: addDays(now, 3),
            complianceWindowEndsAt: drillWindowEnd(addDays(now, 3)),
            status: "SCHEDULED",
            attendance: [{ userId: crew7._id, attended: false }],
            expectedParticipants: 7,
            createdById: admin._id,
        },
        {
            shipId: s3._id,
            drillType: "Abandon ship drill",
            scheduledAt: addDays(now, -20),
            complianceWindowEndsAt: drillWindowEnd(addDays(now, -20)),
            status: "COMPLETED",
            completedAt: addDays(now, -19),
            attendance: [{ userId: crew7._id, attended: true }],
            expectedParticipants: 9,
            createdById: admin._id,
        },
        {
            shipId: s3._id,
            drillType: "Medical emergency response",
            scheduledAt: addDays(now, 20),
            complianceWindowEndsAt: drillWindowEnd(addDays(now, 20)),
            status: "CANCELLED",
            attendance: [],
            expectedParticipants: 6,
            createdById: admin._id,
        },
    ];
    const insertedDrills = await ScheduledDrillModel.insertMany(drillPayload);
    const auditPayload = [];
    const pushAudit = (a) => {
        const { dayOffset, hourInDay = 9, ...rest } = a;
        const at = addHours(addDays(now, -dayOffset), hourInDay);
        auditPayload.push({ ...rest, at });
    };
    const noteActors = [crew._id, crew2._id, crew7._id, admin._id];
    for (let i = 0; i < insertedMaint.length; i++) {
        const task = insertedMaint[i];
        const id = task._id.toString();
        pushAudit({
            actorId: admin._id,
            action: "MAINTENANCE_CREATED",
            entityType: "MaintenanceTask",
            entityId: id,
            summary: `Created: ${task.title}`,
            dayOffset: i % 45,
            hourInDay: 8 + (i % 6),
        });
        if (i % 4 === 1) {
            pushAudit({
                actorId: admin._id,
                action: "MAINTENANCE_UPDATED",
                entityType: "MaintenanceTask",
                entityId: id,
                summary: `Status / assignment update — ${task.title}`,
                dayOffset: (i + 2) % 40,
                hourInDay: 14,
            });
        }
        if (i % 7 === 0) {
            pushAudit({
                actorId: noteActors[i % noteActors.length],
                action: "MAINTENANCE_NOTE_ADDED",
                entityType: "MaintenanceTask",
                entityId: id,
                summary: `Note added on task ${id.slice(-6)}`,
                dayOffset: (i + 1) % 38,
                hourInDay: 11,
            });
        }
    }
    for (let i = 0; i < insertedDrills.length; i++) {
        const drill = insertedDrills[i];
        const id = drill._id.toString();
        pushAudit({
            actorId: admin._id,
            action: "DRILL_SCHEDULED",
            entityType: "ScheduledDrill",
            entityId: id,
            summary: `Scheduled: ${drill.drillType}`,
            dayOffset: 5 + (i * 3) % 35,
            hourInDay: 10,
        });
        if (drill.status === "COMPLETED") {
            pushAudit({
                actorId: admin._id,
                action: "DRILL_COMPLETED",
                entityType: "ScheduledDrill",
                entityId: id,
                summary: `Completed: ${drill.drillType}`,
                dayOffset: 8 + (i * 2) % 32,
                hourInDay: 16,
            });
        }
        if (drill.status === "MISSED") {
            pushAudit({
                actorId: admin._id,
                action: "DRILL_ATTENDANCE_UPDATED",
                entityType: "ScheduledDrill",
                entityId: id,
                summary: `Missed compliance window — ${drill.drillType}`,
                dayOffset: 12 + i,
                hourInDay: 7,
            });
        }
        if (drill.status === "CANCELLED") {
            pushAudit({
                actorId: admin._id,
                action: "DRILL_CANCELLED",
                entityType: "ScheduledDrill",
                entityId: id,
                summary: `Cancelled — ${drill.drillType}`,
                dayOffset: 14 + i,
                hourInDay: 7,
            });
        }
        if (i % 2 === 0) {
            pushAudit({
                actorId: crew2._id,
                action: "DRILL_ATTENDANCE_UPDATED",
                entityType: "ScheduledDrill",
                entityId: id,
                summary: `Attendance roster updated — ${drill.drillType}`,
                dayOffset: 6 + i,
                hourInDay: 13,
            });
        }
    }
    await AuditLogModel.insertMany(auditPayload);
    console.log("Seed complete.");
    console.log("  Ships: MAR-001, MAR-002, MAR-003");
    console.log("  Crew emails & password: docs/CREW_DEMO_CREDENTIALS.md (repo root)");
    console.log("  Admin: admin@marine.local / admin123");
    console.log("  Compliance (read-only): compliance@marine.local / compliance123");
    console.log(`  Audit log rows: ${auditPayload.length}`);
    await mongoose.disconnect();
}
seed().catch((e) => {
    console.error(e);
    process.exit(1);
});
