import mongoose from "mongoose";
export declare const ScheduledDrillModel: mongoose.Model<{
    status: "COMPLETED" | "SCHEDULED" | "MISSED" | "CANCELLED";
    shipId: mongoose.Types.ObjectId;
    drillType: string;
    scheduledAt: NativeDate;
    complianceWindowEndsAt: NativeDate;
    attendance: mongoose.Types.DocumentArray<{
        userId: mongoose.Types.ObjectId;
        attended: boolean;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        userId: mongoose.Types.ObjectId;
        attended: boolean;
    }> & {
        userId: mongoose.Types.ObjectId;
        attended: boolean;
    }>;
    expectedParticipants: number;
    completedAt?: NativeDate | null | undefined;
    createdById?: mongoose.Types.ObjectId | null | undefined;
} & mongoose.DefaultTimestampProps, {}, {}, {}, mongoose.Document<unknown, {}, {
    status: "COMPLETED" | "SCHEDULED" | "MISSED" | "CANCELLED";
    shipId: mongoose.Types.ObjectId;
    drillType: string;
    scheduledAt: NativeDate;
    complianceWindowEndsAt: NativeDate;
    attendance: mongoose.Types.DocumentArray<{
        userId: mongoose.Types.ObjectId;
        attended: boolean;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        userId: mongoose.Types.ObjectId;
        attended: boolean;
    }> & {
        userId: mongoose.Types.ObjectId;
        attended: boolean;
    }>;
    expectedParticipants: number;
    completedAt?: NativeDate | null | undefined;
    createdById?: mongoose.Types.ObjectId | null | undefined;
} & mongoose.DefaultTimestampProps, {}, {
    timestamps: true;
}> & {
    status: "COMPLETED" | "SCHEDULED" | "MISSED" | "CANCELLED";
    shipId: mongoose.Types.ObjectId;
    drillType: string;
    scheduledAt: NativeDate;
    complianceWindowEndsAt: NativeDate;
    attendance: mongoose.Types.DocumentArray<{
        userId: mongoose.Types.ObjectId;
        attended: boolean;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        userId: mongoose.Types.ObjectId;
        attended: boolean;
    }> & {
        userId: mongoose.Types.ObjectId;
        attended: boolean;
    }>;
    expectedParticipants: number;
    completedAt?: NativeDate | null | undefined;
    createdById?: mongoose.Types.ObjectId | null | undefined;
} & mongoose.DefaultTimestampProps & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: true;
}, {
    status: "COMPLETED" | "SCHEDULED" | "MISSED" | "CANCELLED";
    shipId: mongoose.Types.ObjectId;
    drillType: string;
    scheduledAt: NativeDate;
    complianceWindowEndsAt: NativeDate;
    attendance: mongoose.Types.DocumentArray<{
        userId: mongoose.Types.ObjectId;
        attended: boolean;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        userId: mongoose.Types.ObjectId;
        attended: boolean;
    }> & {
        userId: mongoose.Types.ObjectId;
        attended: boolean;
    }>;
    expectedParticipants: number;
    completedAt?: NativeDate | null | undefined;
    createdById?: mongoose.Types.ObjectId | null | undefined;
} & mongoose.DefaultTimestampProps, mongoose.Document<unknown, {}, mongoose.FlatRecord<{
    status: "COMPLETED" | "SCHEDULED" | "MISSED" | "CANCELLED";
    shipId: mongoose.Types.ObjectId;
    drillType: string;
    scheduledAt: NativeDate;
    complianceWindowEndsAt: NativeDate;
    attendance: mongoose.Types.DocumentArray<{
        userId: mongoose.Types.ObjectId;
        attended: boolean;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        userId: mongoose.Types.ObjectId;
        attended: boolean;
    }> & {
        userId: mongoose.Types.ObjectId;
        attended: boolean;
    }>;
    expectedParticipants: number;
    completedAt?: NativeDate | null | undefined;
    createdById?: mongoose.Types.ObjectId | null | undefined;
} & mongoose.DefaultTimestampProps>, {}, mongoose.MergeType<mongoose.DefaultSchemaOptions, {
    timestamps: true;
}>> & mongoose.FlatRecord<{
    status: "COMPLETED" | "SCHEDULED" | "MISSED" | "CANCELLED";
    shipId: mongoose.Types.ObjectId;
    drillType: string;
    scheduledAt: NativeDate;
    complianceWindowEndsAt: NativeDate;
    attendance: mongoose.Types.DocumentArray<{
        userId: mongoose.Types.ObjectId;
        attended: boolean;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        userId: mongoose.Types.ObjectId;
        attended: boolean;
    }> & {
        userId: mongoose.Types.ObjectId;
        attended: boolean;
    }>;
    expectedParticipants: number;
    completedAt?: NativeDate | null | undefined;
    createdById?: mongoose.Types.ObjectId | null | undefined;
} & mongoose.DefaultTimestampProps> & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>>;
