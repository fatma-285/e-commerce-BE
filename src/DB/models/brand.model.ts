import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types, UpdateQuery } from "mongoose";
import { User } from "src/common/decorator/user.decorator";
import slugify from "slugify";

@Schema({
    timestamps: true,
    strictQuery: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
})
export class Brand {

    @Prop({
        type: String,
        trim: true,
        min: 3,
        max: 25,
        unique: true,
        required: true
    })
    name: string;

    @Prop({
        type: String,
        trim: true,
        min: 3,
        required: true
    })
    slogan: string;


    @Prop({
        type: String,
        default: function (this: Brand) {
            return slugify(this.name, { replacement: "-", trim: true, lower: true })
        }
    })
    slug: string;

    @Prop({
        type: String,
        required: true
    })
    logo: string;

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
        type: Boolean,
        default: false
    })
    isDeleted: boolean;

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

export const BrandSchema = SchemaFactory.createForClass(Brand)

BrandSchema.pre(["findOneAndUpdate", "updateOne"], function () {
    const updated = this.getUpdate() as UpdateQuery<Brand>;
    if (updated.name) {
        updated.slug = slugify(updated.name, { replacement: "-", trim: true, lower: true })
    }
})


export type HBrandDocument = HydratedDocument<Brand>

export const BrandModel = MongooseModule.forFeature([{ name: Brand.name, schema: BrandSchema }])