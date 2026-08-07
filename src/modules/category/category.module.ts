import { Module } from '@nestjs/common';
import { CategoryController } from './category.controller';
import { CategoryService } from './category.service';
import { JwtService } from '@nestjs/jwt';
import RedisService from 'src/common/services/redis.service';
import { S3Service } from 'src/common/services/s3.service';
import TokenService from 'src/common/services/token.service';
import UserRepository from 'src/DB/repositories/user.repository';
import { RedisModule } from 'src/common/redis/redis.module';
import { UserModel } from 'src/DB/models/user.model';
import { CategoryModel } from 'src/DB/models/category.model';
import CategoryRepository from 'src/DB/repositories/category.repository';
import BrandRepository from 'src/DB/repositories/brand.repository';
import { BrandModel } from 'src/DB/models/brand.model';

@Module({
  imports: [
    UserModel,
    RedisModule,
    CategoryModel,
    BrandModel
  ],
  controllers: [CategoryController],
  providers: [
    CategoryService,
    TokenService,
    JwtService,
    UserRepository,
    RedisService,
    S3Service,
    BrandRepository,
    CategoryRepository
  ]
})
export class CategoryModule { }
