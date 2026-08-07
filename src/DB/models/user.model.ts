import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import { GenderEnum, RoleEnum } from "src/common/enum/user.enum";
import { encrypt } from "src/common/utils/security/encrypt.security";
import { Hash } from "src/common/utils/security/hash.security";
import { Product } from "./product.model";
@Schema({
    timestamps: true,
    strictQuery: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
})
export class User {

    @Prop({
        type: String,
        trim: true,
        min: 3,
        max: 25,
        required: true
    })
    userName: string;

    @Prop({
        type: String,
        trim: true,
        unique: true,
        required: true
    })
    email: string;

    @Prop({
        type: String,
        trim: true,
        min: 8,
        max: 20,
        required: true
    })
    password: string;

    @Prop({
        type: String,
        enum: RoleEnum,
        default: RoleEnum.user
    })
    role: RoleEnum;

    @Prop({
        type: Number,
        min: 20,
        max: 60,
    })
    age: number;

    @Prop({
        type: String,
        trim: true,
    })
    profilePic?: string;

    @Prop({
        type: String,
        trim: true,
    })
    confirmed?: boolean;

    @Prop({
        type: String,
        trim: true,
    })
    phone?: string;

    @Prop({
        type: String,
        trim: true,
    })
    address?: string;

    @Prop({
        type: String,
        enum: GenderEnum,
        default: GenderEnum.male
    })
    gender?: GenderEnum;

      @Prop({
        type:[{
            type:Types.ObjectId,
            ref:Product.name
        }]
    })
    wishList:Types.ObjectId[]
}

export const UserSchema = SchemaFactory.createForClass(User)

UserSchema.pre("save", function () {
    
    if (this.isModified("password")) {
        this.password = Hash({ plainText: this.password })
    }
})

export type HUserDocument = HydratedDocument<User>

export const UserModel = MongooseModule.forFeature([{ name: User.name, schema: UserSchema }])