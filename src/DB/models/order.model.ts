import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types, UpdateQuery } from "mongoose";
import { User } from "src/common/decorator/user.decorator";
import slugify from "slugify";
import { Cart } from "./cart.model";
import { Coupon } from "./coupon.model";
import { order_status, payment_method, payment_status } from "src/common/enum/order.enum";

@Schema({
    timestamps: true,
    strictQuery: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
})
export class Order {


    @Prop({
        type: Types.ObjectId,
        ref: User.name,
        required: true
    })
    userId: Types.ObjectId;

    @Prop({
        type: Types.ObjectId,
        ref: Cart.name,
        required: true
    })
    cart: Types.ObjectId;

    @Prop({
        type: Types.ObjectId,
        ref: Coupon.name,
    })
    coupon: Types.ObjectId;

    @Prop({
        type: Number,
        required: true
    })
    totalPrice: number;

    @Prop({
        type: String,
        required: true
    })
    address: string;

    @Prop({
        type: String,
        required: true
    })
    phone: string;

    @Prop({
        type: String,
        enum: payment_status,
        required: true
    })
    status: payment_status;

    @Prop({
        type: String,
        enum: payment_method,
        required: true
    })
    paymentMethod: payment_method;

    @Prop({
        type: Date,
        default: () => new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    })
    arrivedAt: Date;

    @Prop({
        type: {
            paidAt: Date,
            deleviredAt: Date,
            deliverdBy: { type: Types.ObjectId },
            refundAt: Date,
            refundBy: { type: Types.ObjectId },
        }
    })
    orderChanges: Object;
}

export const OrderSchema = SchemaFactory.createForClass(Order)

export type HOrderDocument = HydratedDocument<Order>

export const OrderModel = MongooseModule.forFeature([{ name: Order.name, schema: OrderSchema }])