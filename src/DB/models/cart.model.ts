import slugify from 'slugify';
import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types, UpdateQuery } from "mongoose";
import { User } from "src/common/decorator/user.decorator";
import { Product } from './product.model';

@Schema({
    timestamps: true,
    strictQuery: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
})
export class CartProduct {
    @Prop({
        type: Types.ObjectId,
        ref: Product.name,
        required: true
    })
    productId: Types.ObjectId

    @Prop({
        type: Number,
        required: true
    })
    quantity: number

    @Prop({
        type: Number,
        required: true
    })
    finalPrice: number
}

@Schema({
    timestamps: true,
    strictQuery: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
})
export class Cart {

    @Prop({
        type: [CartProduct]
    })
    products: CartProduct[]

    @Prop({
        type: Number,
    })
    subTotal: number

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

export const CartSchema = SchemaFactory.createForClass(Cart)

CartSchema.pre("save", function () {
    this.subTotal=this.products.reduce((total,product)=>total+(product.finalPrice*product.quantity),0)
})

export type HCartDocument = HydratedDocument<Cart>

export const CartModel = MongooseModule.forFeature([{ name: Cart.name, schema: CartSchema }])