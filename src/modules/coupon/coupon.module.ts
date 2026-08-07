import { Module } from '@nestjs/common';
import { UserModel } from 'src/DB/models/user.model';
import TokenService from 'src/common/services/token.service';
import { JwtService } from '@nestjs/jwt';
import UserRepository from 'src/DB/repositories/user.repository';
import RedisService from 'src/common/services/redis.service';
import { RedisModule } from 'src/common/redis/redis.module';
import BrandRepository from 'src/DB/repositories/brand.repository';
import { BrandModel } from 'src/DB/models/brand.model';
import { S3Service } from 'src/common/services/s3.service';
import { CouponModel } from 'src/DB/models/coupon.model';
import { CouponController } from './coupon.controller';
import CouponRepository from 'src/DB/repositories/coupon.repository';
import { CouponService } from './coupon.service';

@Module({
  imports: [
    CouponModel,
    UserModel,
    RedisModule,
    BrandModel
  ],
  controllers: [CouponController],
  providers: [
    CouponService,
    TokenService,
    JwtService,
    UserRepository,
    RedisService,
    BrandRepository,
    S3Service,
    CouponRepository
  ]
})
export class BrandModule { }
