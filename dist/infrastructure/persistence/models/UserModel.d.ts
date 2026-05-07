import mongoose from "mongoose";
export type UserRole = "ADMIN" | "CREW" | "COMPLIANCE_VIEWER";
export declare const UserModel: mongoose.Model<{
    name: string;
    role: "ADMIN" | "CREW" | "COMPLIANCE_VIEWER";
    shipIds: mongoose.Types.ObjectId[];
    email: string;
    passwordHash: string;
    isActive: boolean;
} & mongoose.DefaultTimestampProps, {}, {}, {}, mongoose.Document<unknown, {}, {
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
}, mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: true;
}, {
    name: string;
    role: "ADMIN" | "CREW" | "COMPLIANCE_VIEWER";
    shipIds: mongoose.Types.ObjectId[];
    email: string;
    passwordHash: string;
    isActive: boolean;
} & mongoose.DefaultTimestampProps, mongoose.Document<unknown, {}, mongoose.FlatRecord<{
    name: string;
    role: "ADMIN" | "CREW" | "COMPLIANCE_VIEWER";
    shipIds: mongoose.Types.ObjectId[];
    email: string;
    passwordHash: string;
    isActive: boolean;
} & mongoose.DefaultTimestampProps>, {}, mongoose.MergeType<mongoose.DefaultSchemaOptions, {
    timestamps: true;
}>> & mongoose.FlatRecord<{
    name: string;
    role: "ADMIN" | "CREW" | "COMPLIANCE_VIEWER";
    shipIds: mongoose.Types.ObjectId[];
    email: string;
    passwordHash: string;
    isActive: boolean;
} & mongoose.DefaultTimestampProps> & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>>;
