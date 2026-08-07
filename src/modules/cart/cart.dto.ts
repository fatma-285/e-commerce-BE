import { IsMongoId, IsNotEmpty, IsNumber, IsPositive, Min } from "class-validator";
import { Types } from "mongoose";

export class createCartDto {
    @IsNotEmpty()
    @IsNumber()
    @Min(1)
    @IsPositive()
    quantity: number;
    
    @IsNotEmpty()
    @IsMongoId()
    productId: Types.ObjectId
}


export class updateProductQuantityDto extends createCartDto{
}