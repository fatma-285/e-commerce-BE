import { BadGatewayException, BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import BrandRepository from 'src/DB/repositories/brand.repository';
import type { HUserDocument } from 'src/DB/models/user.model';
import { S3Service } from 'src/common/services/s3.service';
import { Types } from 'mongoose';
import UserRepository from 'src/DB/repositories/user.repository';
import CouponRepository from 'src/DB/repositories/coupon.repository';
import { createCouponDto, updateCouponDto } from './coupon.dto';

@Injectable()
export class CouponService {

    constructor(
        private readonly _userRepo: UserRepository,
        private readonly _couponRepo: CouponRepository,
    ) { }

    async createCoupon(body: createCouponDto, user: HUserDocument) {
        const { amount, code, fromDate, toDate } = body

        if (await this._couponRepo.find({ filter: { code: code.toLocaleLowerCase() } })) {
            throw new ConflictException("coupon already exists")
        }

        const coupon = await this._couponRepo.create({ amount, code, fromDate, toDate, createdBy: user._id })
        return coupon
    }

    async updateCoupon(body: updateCouponDto, couponId: Types.ObjectId, user: HUserDocument) {
        const { amount, code, fromDate, toDate } = body

        const coupon = await this._couponRepo.findOne({ filter: { _id: couponId } })
        if (!coupon) {
            throw new BadRequestException("coupon not found")
        }

        if (
            code && code === coupon.code ||
            amount && amount === coupon.amount ||
            fromDate && fromDate === coupon.fromDate ||
            toDate && toDate === coupon.toDate
        ) {
            throw new BadRequestException("make any change to update")
        }
        const updated = await this._couponRepo.findOneAndUpdate({
            filter: { _id: couponId },
            update: {
                ...(amount ? { amount } : undefined),
                ...(code ? { code } : undefined),
                ...(fromDate ? { fromDate } : undefined),
                ...(toDate ? { toDate } : undefined),
                updatedBy: user._id
            }
        })
        return updated

    }

    async getAllCoupons() {
        const coupons = await this._couponRepo.find();
        return coupons
    }
}
