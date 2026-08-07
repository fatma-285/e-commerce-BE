import slugify from 'slugify';
import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types, UpdateQuery } from "mongoose";
import { User } from "src/common/decorator/user.decorator";

@Schema({
    timestamps: true,
    strictQuery: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
})
export class Category {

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
        default: function (this: Category) {
            return slugify(this.name, { replacement: "-", trim: true, lower: true })
        }
    })
    slug: string;

    @Prop({
        type: String,
        required: true
    })
    image: string;

    @Prop({type:[
       { type: Types.ObjectId,
        ref: User.name,}
    ]
    })
    brands: Types.ObjectId[]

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
        type: Date,
    })
    restoredAt: Date;

    @Prop({
        type: Types.ObjectId,
        ref: User.name,
    })
    deletedBy: Types.ObjectId;

}

export const CategorySchema = SchemaFactory.createForClass(Category)

CategorySchema.pre(["findOneAndUpdate", "updateOne"], function () {
    const updated = this.getUpdate() as UpdateQuery<Category>;
    if (updated.name) {
        updated.slug = slugify(updated.name, { replacement: "-", trim: true, lower: true })
    }
})

CategorySchema.pre(/^find/, function () {

});

export type HCategoryDocument = HydratedDocument<Category>

export const CategoryModel = MongooseModule.forFeature([{ name: Category.name, schema: CategorySchema }])