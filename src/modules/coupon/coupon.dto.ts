import { PartialType } from "@nestjs/mapped-types";
import { Type } from "class-transformer";
import { IsDate, IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, Length, Max, Min, Validate } from "class-validator";
import { Types } from "mongoose";
import { AtLeastOne } from "src/common/decorator/brand.decorator";
import { ValidateCouponDate } from "src/common/decorator/couponDate.decorator";

export class createCouponDto {
    @Length(3, 50)
    @IsNotEmpty()
    @IsString()
    code: string;

    @IsNotEmpty()
    @IsPositive()
    @IsNumber()
    @Min(1)
    @Max(100)
    amount: number;

    
    @IsDate()
    @Type(() => Date)
    @IsNotEmpty()
    @Validate(ValidateCouponDate)
    fromDate:Date;

    @IsDate()
    @Type(() => Date)
    @IsNotEmpty()
    toDate:Date;
}

export class updateCouponDto extends PartialType(createCouponDto) {}