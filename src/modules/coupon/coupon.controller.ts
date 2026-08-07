import { Body, Controller, Get, Param, ParseFilePipe, Patch, Post, Query, UploadedFile, UseInterceptors } from '@nestjs/common';
import { Auth } from 'src/common/decorator/auth.decorator';
import { RoleEnum } from 'src/common/enum/user.enum';
import { FileInterceptor } from '@nestjs/platform-express';
import multer_cloud from 'src/common/utils/multer.cloud';
import { User } from 'src/common/decorator/user.decorator';
import type { HUserDocument } from 'src/DB/models/user.model';
import { CouponService } from './coupon.service';
import { createCouponDto, updateCouponDto } from './coupon.dto';
import { Types } from 'mongoose';

@Controller('coupon')
export class CouponController {

    constructor(
        private readonly _couponService: CouponService
    ) { }

    //*********************************Create Coupon******************************** */

    @Post("create")
    @Auth({ access_roles: [RoleEnum.admin] })
    createCoupon(
        @Body() body: createCouponDto,
        @User() user: HUserDocument
    ) {
        return this._couponService.createCoupon(body, user)
    }

    //*********************************Update Coupon******************************** */

  @Patch("update/:id")
    @Auth({ access_roles: [RoleEnum.admin] })
    updateBrand(
        @Param('id') id: Types.ObjectId,
        @Body() body: updateCouponDto,
        @User() user: HUserDocument
    ) {
        return this._couponService.updateCoupon(body, id, user)
    }
    
    //*********************************Get All Coupons******************************** */
    @Get("all")
    getAllCoupons() {
        return this._couponService.getAllCoupons()
    }
}
