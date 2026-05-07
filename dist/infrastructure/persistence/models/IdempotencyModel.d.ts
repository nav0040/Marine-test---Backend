import mongoose from "mongoose";
export declare const IdempotencyModel: mongoose.Model<{
    route: string;
    createdAt: NativeDate;
    statusCode: number;
    key: string;
    userId: mongoose.Types.ObjectId;
    responseBody: string;
}, {}, {}, {}, mongoose.Document<unknown, {}, {
    route: string;
    createdAt: NativeDate;
    statusCode: number;
    key: string;
    userId: mongoose.Types.ObjectId;
    responseBody: string;
}, {}, {
    timestamps: false;
}> & {
    route: string;
    createdAt: NativeDate;
    statusCode: number;
    key: string;
    userId: mongoose.Types.ObjectId;
    responseBody: string;
} & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: false;
}, {
    route: string;
    createdAt: NativeDate;
    statusCode: number;
    key: string;
    userId: mongoose.Types.ObjectId;
    responseBody: string;
}, mongoose.Document<unknown, {}, mongoose.FlatRecord<{
    route: string;
    createdAt: NativeDate;
    statusCode: number;
    key: string;
    userId: mongoose.Types.ObjectId;
    responseBody: string;
}>, {}, mongoose.MergeType<mongoose.DefaultSchemaOptions, {
    timestamps: false;
}>> & mongoose.FlatRecord<{
    route: string;
    createdAt: NativeDate;
    statusCode: number;
    key: string;
    userId: mongoose.Types.ObjectId;
    responseBody: string;
}> & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>>;
