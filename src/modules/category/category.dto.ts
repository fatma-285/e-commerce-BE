import { PartialType } from "@nestjs/mapped-types";
import { Type } from "class-transformer";
import { IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, Length, Validate } from "class-validator";
import { Types } from "mongoose";
import { AtLeastOne } from "src/common/decorator/brand.decorator";
import { ValidateIds } from "src/common/decorator/category.decorator";

export class createCategoryDto {
    @Length(3, 50)
    @IsNotEmpty()
    @IsString()
    name: string;
    
    @Validate(ValidateIds)
    brands: Types.ObjectId[];
}

@AtLeastOne(["name", "slogan"])
export class updateCategoryDto  extends PartialType(createCategoryDto) {}

export class IdDto{
    @IsNotEmpty()
    @IsMongoId()
    id:Types.ObjectId
}

export class QueryDto{

    @IsNotEmpty()
    @IsPositive()
    @IsNumber()
    @IsOptional()
    @Type(() => Number)
    page?:number

    @IsNotEmpty()
    @IsPositive()
    @IsNumber()
    @IsOptional()
    @Type(() => Number)
    limit?:number


    @IsOptional()
    @IsString()
    search?:string
}