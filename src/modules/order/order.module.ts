import { Module } from '@nestjs/common';
import { OrderController } from './order.controller';
import CouponRepository from 'src/DB/repositories/coupon.repository';
import { JwtService } from '@nestjs/jwt';
import { RedisModule } from 'src/common/redis/redis.module';
import RedisService from 'src/common/services/redis.service';
import TokenService from 'src/common/services/token.service';
import ProductRepository from 'src/DB/repositories/product.repository';
import UserRepository from 'src/DB/repositories/user.repository';
import { CategoryService } from '../category/category.service';
import { ProductService } from '../product/product.service';
import { BrandModel } from 'src/DB/models/brand.model';
import { CategoryModel } from 'src/DB/models/category.model';
import { CouponModel } from 'src/DB/models/coupon.model';
import { OrderModel } from 'src/DB/models/order.model';
import { ProductModel } from 'src/DB/models/product.model';
import { UserModel } from 'src/DB/models/user.model';
import OrderRepository from 'src/DB/repositories/order.repository';
import CartRepository from 'src/DB/repositories/cart.repository';
import { CartModel } from 'src/DB/models/cart.model';
import { OrderService } from './order.service';

@Module({
    imports: [
        UserModel,
        RedisModule,
        ProductModel,
        OrderModel,
        CouponModel,
        CartModel
    ],
    controllers: [OrderController],
    providers: [
        OrderService,
        TokenService,
        JwtService,
        RedisService,
        ProductService,
        UserRepository,
        CouponRepository,
        ProductRepository,
        OrderRepository,
        CartRepository
    ],
})
export class OrderModule {}


