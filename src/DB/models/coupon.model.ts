import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import { User } from "src/common/decorator/user.decorator";

@Schema({
    timestamps: true,
    strictQuery: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
})
export class Coupon {

    @Prop({
        type:[{
            type:Types.ObjectId,
            ref:User.name
        }]
    })
    usedBy: Types.ObjectId;

    @Prop({
        type: Number,
        min: 1,
        max: 100,
        required: true
    })
    amount: number;

    @Prop({
        type: String,
        required: true,
        unique:true,
        lowercase:true
    })
    code: string;

     @Prop({
        type: Date,
        required: true
    })
    fromDate: Date;
     
    @Prop({
        type: Date,
        required: true
    })
    toDate: Date;

    @Prop({
        type: Types.ObjectId,
        ref: User.name,
        required: true
    })
    createdBy: Types.ObjectId;

    @Prop({
        type: Types.ObjectId,
        ref: User.name,
    })
    updatedBy: Types.ObjectId;

    @Prop({
        type: Date,
    })
    deletedAt: Date;

    @Prop({
        type: Types.ObjectId,
        ref: User.name,
    })
    deletedBy: Types.ObjectId;

}

export const CouponSchema = SchemaFactory.createForClass(Coupon)


export type HCouponDocument = HydratedDocument<Coupon>

export const CouponModel = MongooseModule.forFeature([{ name: Coupon.name, schema: CouponSchema }])