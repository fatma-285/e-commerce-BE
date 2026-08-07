import { IsEnum, IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, Length } from "class-validator";
import { Types } from "mongoose";
import { payment_method } from "src/common/enum/order.enum";


export class createOrderDto {
    @IsNotEmpty()
    @IsString()
    phone: string;
   
    @IsNotEmpty()
    @IsString()
    address: string;

    @IsString()
    @IsOptional()
    couponCode: string;

    @IsNotEmpty()
    @IsEnum(payment_method)
    paymentMethod: string;
}