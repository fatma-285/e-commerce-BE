import { PartialType } from "@nestjs/mapped-types";
import { Type } from "class-transformer";
import { IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, Length } from "class-validator";
import { Types } from "mongoose";
import { AtLeastOne } from "src/common/decorator/brand.decorator";

export class createBrandDto {
    @Length(3, 50)
    @IsNotEmpty()
    @IsString()
    name: string;
    @Length(3, 100)
    @IsNotEmpty()
    @IsString()
    slogan: string;
}

@AtLeastOne(["name", "slogan"])
export class updateBrandDto  extends PartialType(createBrandDto) {}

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