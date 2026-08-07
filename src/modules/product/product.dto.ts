import { PartialType } from "@nestjs/mapped-types";
import { Type } from "class-transformer";
import { IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, Length, Max, Min } from "class-validator";
import { Types } from "mongoose";
import { AtLeastOne } from "src/common/decorator/brand.decorator";

export class createProductDto {
    @Length(3, 50)
    @IsNotEmpty()
    @IsString()
    name: string;

    @Length(3, 100)
    @IsNotEmpty()
    @IsString()
    description: string;

    @IsNotEmpty()
    @IsMongoId()
    brandId: Types.ObjectId;

    @IsNotEmpty()
    @IsMongoId()
    categoryId: Types.ObjectId;

    
    @IsNumber()
    @IsPositive()
    @IsNumber()
    @Type(() => Number)
    price: number

    @IsNumber()
    @IsPositive()
    @IsOptional()
    @Min(1)
    @Max(100)
    @Type(() => Number)
    discount?: number
    
    @IsNumber()
    @IsPositive()
    @IsOptional()
    @Type(() => Number)
    pricePre?: number

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    @Type(() => Number)
    stock: number
}


@AtLeastOne(["name","description","brandId","categoryId","price","discount","pricePre","stock"])
export class updateProductDto  extends PartialType(createProductDto) {}


