import { Module } from '@nestjs/common';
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
import { CartController } from './cart.controller';
import { CartService } from './cart.service';
import { CartModel } from 'src/DB/models/cart.model';
import CartRepository from 'src/DB/repositories/cart.repository';
import { ProductModel } from 'src/DB/models/product.model';
import ProductRepository from 'src/DB/repositories/product.repository';

@Module({
  imports: [
    UserModel,
    RedisModule,
    CategoryModel,
    CartModel,
    ProductModel,
  ],
  controllers: [CartController],
  providers: [
    CartService,
    TokenService,
    JwtService,
    UserRepository,
    RedisService,
    CategoryRepository,
    CartRepository,
    ProductRepository
  ]
})
export class CartModule { }
