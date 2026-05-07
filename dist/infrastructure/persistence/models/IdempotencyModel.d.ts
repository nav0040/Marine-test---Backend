import mongoose from "mongoose";
export declare const IdempotencyModel: mongoose.Model<{
    createdAt: NativeDate;
    route: string;
    statusCode: number;
    key: string;
    userId: mongoose.Types.ObjectId;
    responseBody: string;
}, {}, {}, {}, mongoose.Document<unknown, {}, {
    createdAt: NativeDate;
    route: string;
    statusCode: number;
    key: string;
    userId: mongoose.Types.ObjectId;
    responseBody: string;
}, {}, {
    timestamps: false;
}> & {
    createdAt: NativeDate;
    route: string;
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
    createdAt: NativeDate;
    route: string;
    statusCode: number;
    key: string;
    userId: mongoose.Types.ObjectId;
    responseBody: string;
}, mongoose.Document<unknown, {}, mongoose.FlatRecord<{
    createdAt: NativeDate;
    route: string;
    statusCode: number;
    key: string;
    userId: mongoose.Types.ObjectId;
    responseBody: string;
}>, {}, mongoose.MergeType<mongoose.DefaultSchemaOptions, {
    timestamps: false;
}>> & mongoose.FlatRecord<{
    createdAt: NativeDate;
    route: string;
    statusCode: number;
    key: string;
    userId: mongoose.Types.ObjectId;
    responseBody: string;
}> & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>>;
