import mongoose from "mongoose";
export declare const MaintenanceTaskModel: mongoose.Model<{
    description: string;
    status: "PENDING" | "IN_PROGRESS" | "COMPLETED";
    shipId: mongoose.Types.ObjectId;
    title: string;
    dueDate: NativeDate;
    assignedUserIds: mongoose.Types.ObjectId[];
    notes: mongoose.Types.DocumentArray<{
        text: string;
        createdAt: NativeDate;
        authorId: mongoose.Types.ObjectId;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        text: string;
        createdAt: NativeDate;
        authorId: mongoose.Types.ObjectId;
    }> & {
        text: string;
        createdAt: NativeDate;
        authorId: mongoose.Types.ObjectId;
    }>;
    completedAt?: NativeDate | null | undefined;
    createdById?: mongoose.Types.ObjectId | null | undefined;
} & mongoose.DefaultTimestampProps, {}, {}, {}, mongoose.Document<unknown, {}, {
    description: string;
    status: "PENDING" | "IN_PROGRESS" | "COMPLETED";
    shipId: mongoose.Types.ObjectId;
    title: string;
    dueDate: NativeDate;
    assignedUserIds: mongoose.Types.ObjectId[];
    notes: mongoose.Types.DocumentArray<{
        text: string;
        createdAt: NativeDate;
        authorId: mongoose.Types.ObjectId;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        text: string;
        createdAt: NativeDate;
        authorId: mongoose.Types.ObjectId;
    }> & {
        text: string;
        createdAt: NativeDate;
        authorId: mongoose.Types.ObjectId;
    }>;
    completedAt?: NativeDate | null | undefined;
    createdById?: mongoose.Types.ObjectId | null | undefined;
} & mongoose.DefaultTimestampProps, {}, {
    timestamps: true;
}> & {
    description: string;
    status: "PENDING" | "IN_PROGRESS" | "COMPLETED";
    shipId: mongoose.Types.ObjectId;
    title: string;
    dueDate: NativeDate;
    assignedUserIds: mongoose.Types.ObjectId[];
    notes: mongoose.Types.DocumentArray<{
        text: string;
        createdAt: NativeDate;
        authorId: mongoose.Types.ObjectId;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        text: string;
        createdAt: NativeDate;
        authorId: mongoose.Types.ObjectId;
    }> & {
        text: string;
        createdAt: NativeDate;
        authorId: mongoose.Types.ObjectId;
    }>;
    completedAt?: NativeDate | null | undefined;
    createdById?: mongoose.Types.ObjectId | null | undefined;
} & mongoose.DefaultTimestampProps & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: true;
}, {
    description: string;
    status: "PENDING" | "IN_PROGRESS" | "COMPLETED";
    shipId: mongoose.Types.ObjectId;
    title: string;
    dueDate: NativeDate;
    assignedUserIds: mongoose.Types.ObjectId[];
    notes: mongoose.Types.DocumentArray<{
        text: string;
        createdAt: NativeDate;
        authorId: mongoose.Types.ObjectId;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        text: string;
        createdAt: NativeDate;
        authorId: mongoose.Types.ObjectId;
    }> & {
        text: string;
        createdAt: NativeDate;
        authorId: mongoose.Types.ObjectId;
    }>;
    completedAt?: NativeDate | null | undefined;
    createdById?: mongoose.Types.ObjectId | null | undefined;
} & mongoose.DefaultTimestampProps, mongoose.Document<unknown, {}, mongoose.FlatRecord<{
    description: string;
    status: "PENDING" | "IN_PROGRESS" | "COMPLETED";
    shipId: mongoose.Types.ObjectId;
    title: string;
    dueDate: NativeDate;
    assignedUserIds: mongoose.Types.ObjectId[];
    notes: mongoose.Types.DocumentArray<{
        text: string;
        createdAt: NativeDate;
        authorId: mongoose.Types.ObjectId;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        text: string;
        createdAt: NativeDate;
        authorId: mongoose.Types.ObjectId;
    }> & {
        text: string;
        createdAt: NativeDate;
        authorId: mongoose.Types.ObjectId;
    }>;
    completedAt?: NativeDate | null | undefined;
    createdById?: mongoose.Types.ObjectId | null | undefined;
} & mongoose.DefaultTimestampProps>, {}, mongoose.MergeType<mongoose.DefaultSchemaOptions, {
    timestamps: true;
}>> & mongoose.FlatRecord<{
    description: string;
    status: "PENDING" | "IN_PROGRESS" | "COMPLETED";
    shipId: mongoose.Types.ObjectId;
    title: string;
    dueDate: NativeDate;
    assignedUserIds: mongoose.Types.ObjectId[];
    notes: mongoose.Types.DocumentArray<{
        text: string;
        createdAt: NativeDate;
        authorId: mongoose.Types.ObjectId;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        text: string;
        createdAt: NativeDate;
        authorId: mongoose.Types.ObjectId;
    }> & {
        text: string;
        createdAt: NativeDate;
        authorId: mongoose.Types.ObjectId;
    }>;
    completedAt?: NativeDate | null | undefined;
    createdById?: mongoose.Types.ObjectId | null | undefined;
} & mongoose.DefaultTimestampProps> & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>>;
