import mongoose from "mongoose";
export declare const AuditLogModel: mongoose.Model<{
    at: NativeDate;
    action: string;
    entityType: string;
    entityId: string;
    actorId?: mongoose.Types.ObjectId | null | undefined;
    summary?: string | null | undefined;
    diff?: any;
    metadata?: any;
}, {}, {}, {}, mongoose.Document<unknown, {}, {
    at: NativeDate;
    action: string;
    entityType: string;
    entityId: string;
    actorId?: mongoose.Types.ObjectId | null | undefined;
    summary?: string | null | undefined;
    diff?: any;
    metadata?: any;
}, {}, {
    timestamps: false;
}> & {
    at: NativeDate;
    action: string;
    entityType: string;
    entityId: string;
    actorId?: mongoose.Types.ObjectId | null | undefined;
    summary?: string | null | undefined;
    diff?: any;
    metadata?: any;
} & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: false;
}, {
    at: NativeDate;
    action: string;
    entityType: string;
    entityId: string;
    actorId?: mongoose.Types.ObjectId | null | undefined;
    summary?: string | null | undefined;
    diff?: any;
    metadata?: any;
}, mongoose.Document<unknown, {}, mongoose.FlatRecord<{
    at: NativeDate;
    action: string;
    entityType: string;
    entityId: string;
    actorId?: mongoose.Types.ObjectId | null | undefined;
    summary?: string | null | undefined;
    diff?: any;
    metadata?: any;
}>, {}, mongoose.MergeType<mongoose.DefaultSchemaOptions, {
    timestamps: false;
}>> & mongoose.FlatRecord<{
    at: NativeDate;
    action: string;
    entityType: string;
    entityId: string;
    actorId?: mongoose.Types.ObjectId | null | undefined;
    summary?: string | null | undefined;
    diff?: any;
    metadata?: any;
}> & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>>;
