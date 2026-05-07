import mongoose from "mongoose";
import type { UserRole } from "../../../domain/types.js";
export declare function findUserByEmail(email: string): Promise<(mongoose.Document<unknown, {}, {
    name: string;
    role: "ADMIN" | "CREW" | "COMPLIANCE_VIEWER";
    shipIds: mongoose.Types.ObjectId[];
    email: string;
    passwordHash: string;
} & mongoose.DefaultTimestampProps, {}, {
    timestamps: true;
}> & {
    name: string;
    role: "ADMIN" | "CREW" | "COMPLIANCE_VIEWER";
    shipIds: mongoose.Types.ObjectId[];
    email: string;
    passwordHash: string;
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
} & mongoose.DefaultTimestampProps, {}, {
    timestamps: true;
}> & {
    name: string;
    role: "ADMIN" | "CREW" | "COMPLIANCE_VIEWER";
    shipIds: mongoose.Types.ObjectId[];
    email: string;
    passwordHash: string;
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
