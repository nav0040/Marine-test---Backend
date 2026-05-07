import mongoose from "mongoose";
import type { UserRole } from "../../../domain/types.js";
export declare function findUserByEmail(email: string): Promise<(mongoose.Document<unknown, {}, {
    name: string;
    role: "ADMIN" | "CREW" | "COMPLIANCE_VIEWER";
    shipIds: mongoose.Types.ObjectId[];
    email: string;
    passwordHash: string;
    isActive: boolean;
} & mongoose.DefaultTimestampProps, {}, {
    timestamps: true;
}> & {
    name: string;
    role: "ADMIN" | "CREW" | "COMPLIANCE_VIEWER";
    shipIds: mongoose.Types.ObjectId[];
    email: string;
    passwordHash: string;
    isActive: boolean;
} & mongoose.DefaultTimestampProps & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}) | null>;
export declare function findUserById(id: string): Promise<(mongoose.FlattenMaps<{
    name: string;
    role: "ADMIN" | "CREW" | "COMPLIANCE_VIEWER";
    shipIds: mongoose.Types.ObjectId[];
    email: string;
    passwordHash: string;
    isActive: boolean;
    createdAt: NativeDate;
    updatedAt: NativeDate;
}> & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}) | null>;
export declare function createUser(input: {
    email: string;
    password: string;
    name: string;
    role: UserRole;
    shipIds?: string[];
}): Promise<mongoose.Document<unknown, {}, {
    name: string;
    role: "ADMIN" | "CREW" | "COMPLIANCE_VIEWER";
    shipIds: mongoose.Types.ObjectId[];
    email: string;
    passwordHash: string;
    isActive: boolean;
} & mongoose.DefaultTimestampProps, {}, {
    timestamps: true;
}> & {
    name: string;
    role: "ADMIN" | "CREW" | "COMPLIANCE_VIEWER";
    shipIds: mongoose.Types.ObjectId[];
    email: string;
    passwordHash: string;
    isActive: boolean;
} & mongoose.DefaultTimestampProps & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>;
export type CrewScope = {
    shipId?: string;
    shipIds?: string[];
};
export declare function countCrewInScope(scope: CrewScope): Promise<number>;
export declare function countCrewCreatedInScope(scope: CrewScope & {
    periodFrom: Date;
    periodTo: Date;
}): Promise<number>;
export type CrewDirectoryScope = "active" | "inactive" | "all";
/** Fleet-wide active vs removed counts (optional ship filter). Ignores search text. */
export declare function countCrewByStatus(shipId?: string): Promise<{
    activeTotal: number;
    removedTotal: number;
}>;
export declare function listCrewPaginated(params: {
    shipId?: string;
    page: number;
    pageSize: number;
    search?: string;
    scope?: CrewDirectoryScope;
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
    summary: {
        activeTotal: number;
        removedTotal: number;
    };
}>;
export declare function softDeactivateCrewById(id: string): Promise<{
    ok: true;
    email: string;
} | {
    ok: false;
    reason: "NOT_FOUND" | "NOT_CREW" | "ALREADY_INACTIVE";
}>;
