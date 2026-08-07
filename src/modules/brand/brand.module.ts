import { Module } from '@nestjs/common';
import { BrandController } from './brand.controller';
import { BrandService } from './brand.service';
import { UserModel } from 'src/DB/models/user.model';
import TokenService from 'src/common/services/token.service';
import { JwtService } from '@nestjs/jwt';
import UserRepository from 'src/DB/repositories/user.repository';
import RedisService from 'src/common/services/redis.service';
import { RedisModule } from 'src/common/redis/redis.module';
import BrandRepository from 'src/DB/repositories/brand.repository';
import { BrandModel } from 'src/DB/models/brand.model';
import { S3Service } from 'src/common/services/s3.service';

@Module({
  imports: [
    UserModel,
    RedisModule,
    BrandModel
  ],
  controllers: [BrandController],
  providers: [
    BrandService,
    TokenService,
    JwtService,
    UserRepository,
    RedisService,
    BrandRepository,
    S3Service
  ]
})
export class BrandModule { }
