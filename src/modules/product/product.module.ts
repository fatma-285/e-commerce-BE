import { Module } from '@nestjs/common';
import { ProductController } from './product.controller';
import ProductRepository from 'src/DB/repositories/product.repository';
import { ProductModel } from 'src/DB/models/product.model';
import { JwtService } from '@nestjs/jwt';
import { RedisModule } from 'src/common/redis/redis.module';
import RedisService from 'src/common/services/redis.service';
import { S3Service } from 'src/common/services/s3.service';
import TokenService from 'src/common/services/token.service';
import { BrandModel } from 'src/DB/models/brand.model';
import { CategoryModel } from 'src/DB/models/category.model';
import { UserModel } from 'src/DB/models/user.model';
import BrandRepository from 'src/DB/repositories/brand.repository';
import CategoryRepository from 'src/DB/repositories/category.repository';
import UserRepository from 'src/DB/repositories/user.repository';
import { CategoryService } from '../category/category.service';
import { ProductService } from './product.service';

@Module({
    imports: [
        UserModel,
        RedisModule,
        CategoryModel,
        BrandModel,
        ProductModel
    ],
    controllers: [ProductController],
    providers: [
        CategoryService,
        TokenService,
        JwtService,
        UserRepository,
        RedisService,
        S3Service,
        BrandRepository,
        CategoryRepository,
        ProductService,
        ProductRepository
    ],
})
export class ProductModule { }
