import { Allow, IsEmail, IsInt, IsNotEmpty, IsOptional, IsString, IsStrongPassword, Length, registerDecorator, Validate, ValidateIf, ValidationArguments, ValidationOptions, ValidatorConstraint, ValidatorConstraintInterface } from "class-validator";
import { GenderEnum } from "src/common/enum/user.enum";
import z from "zod";


@ValidatorConstraint({ name: "matchKey", async: false })
export class MatchKey implements ValidatorConstraintInterface {
    validate(value: string, args: ValidationArguments) {
        return args.value === args.object[args.constraints[0]];
    }
    defaultMessage(args: ValidationArguments) {
        return `${args.property} do not match password`;
    }
}

export function IsMatch(constraints: string[], ValidationOptions?: ValidationOptions) {
    return function (object: object, propertyName: string) {
        registerDecorator({
            target: object.constructor,
            propertyName: propertyName,
            options: ValidationOptions,
            constraints,
            validator: MatchKey,
        })

    }

}

export class CreateUserDto {
    @Length(3, 15, { message: "name must be between 3 and 15 characters" })
    @IsNotEmpty()
    @IsString()
    userName: string;

    @IsNotEmpty()
    @IsEmail()
    email: string;

    @IsNotEmpty()
    @IsStrongPassword()
    password: string;

    @IsNotEmpty()
    @IsInt()
    age: number;

    @ValidateIf((data: CreateUserDto) => { //high priority
        return Boolean(data.password)
    })
    @IsMatch(["password"])
    cPassword: string

    @IsOptional()
    @IsString()
    phone: string

    @IsOptional()
    @IsString()
    gender: GenderEnum
}

export class SignInDto {
    @IsNotEmpty()
    @IsEmail()
    email: string;

    @IsNotEmpty()
    @IsStrongPassword()
    password: string;
}

export class ResendOtpDto {
    @IsNotEmpty()
    @IsEmail()
    email: string;
}

export class ForgotPasswordDto {
    @IsNotEmpty()
    @IsEmail()
    email: string;
}

export class ConfirmEmailDto {
    @IsNotEmpty()
    @IsEmail()
    email: string;

    @IsNotEmpty()
    @IsString()
    otp: string;
}
export class ResetPasswordDto {
    @IsNotEmpty()
    @IsEmail()
    email: string;

    @IsNotEmpty()
    @IsString()
    otp: string;

    @IsNotEmpty()
    @IsStrongPassword()
    password: string;

}

export class UpdatePasswordDto {
    @IsNotEmpty()
    @IsStrongPassword()
    oldPassword: string;

    @IsNotEmpty()
    @IsStrongPassword()
    newPassword: string;

    @IsNotEmpty()
    @IsStrongPassword()
    confirmPassword: string;
}

// export const createUserSchema=z.strictObject({
//     name:z.string(),
//     email:z.string().email(),
//     password:z.string(),
//     cPassword:z.string(),
//     age:z.number(),
// }).superRefine((args,ctx)=>{
//     if(args.password!==args.cPassword){
//         ctx.addIssue({
//             code:"custom",
//             path:["cPassword"],
//             message:"passwords do not match"
//         })
//     }
// })

// export type CreateUserDto=z.infer<typeof createUserSchema>;