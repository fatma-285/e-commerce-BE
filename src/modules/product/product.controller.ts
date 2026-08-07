import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { createProductDto, updateProductDto } from './product.dto';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import multer_cloud from 'src/common/utils/multer.cloud';
import { User } from 'src/common/decorator/user.decorator';
import type { HUserDocument } from 'src/DB/models/user.model';
import { ProductService } from './product.service';
import { RoleEnum } from 'src/common/enum/user.enum';
import { Auth } from 'src/common/decorator/auth.decorator';
import { IdDto, QueryDto } from '../brand/brand.dto';
import { Types } from 'mongoose';

@Controller('product')
export class ProductController {
    constructor(
        private readonly _productService: ProductService
    ) { }

    //*********************************Create Product******************************** */

    @Post("create")
    @Auth({ access_roles: [RoleEnum.admin] })
    @UseInterceptors(FileFieldsInterceptor([
        { name: 'mainImage', maxCount: 1 },
        { name: 'subImages', maxCount: 5 },
    ], multer_cloud()))
    createProduct(
        @Body() body: createProductDto,
        @UploadedFiles() files: { mainImage: Express.Multer.File[], subImages: Express.Multer.File[] },
        @User() user: HUserDocument
    ) {
        return this._productService.createProduct(body, files, user)
    }

    //*********************************Update Product******************************** */

    @Patch("update/:id")
    @Auth({ access_roles: [RoleEnum.admin] })
    @UseInterceptors(FileFieldsInterceptor([
        { name: 'mainImage', maxCount: 1 },
        { name: 'subImages', maxCount: 5 },
    ], multer_cloud()))
    updateBrand(
        @Param() params: IdDto,
        @Body() body: updateProductDto,
        @UploadedFiles() files: { mainImage: Express.Multer.File[], subImages: Express.Multer.File[] },

        @User() user: HUserDocument
    ) {
        return this._productService.updateProduct(body, files, params.id, user)
    }

    //*********************************Delete Product******************************** */

    @Delete("delete/:id")
    @Auth({ access_roles: [RoleEnum.admin] })
    deleteProduct(
        @Param() params: IdDto,
        @User() user: HUserDocument
    ) {
        return this._productService.deleteProduct(params.id, user)
    }

    //*********************************Get All Products******************************** */

    @Get("all")
    getAllProducts(
        @Query() query: QueryDto
    ) {
        return this._productService.getAllProducts(query)
    }

      //*********************************Add Product To WishList******************************** */

    @Patch("wishList/:id")
    @Auth({ access_roles: [RoleEnum.admin] })
    
    addToWishList(
        @Param('id') id:Types.ObjectId,
        @User() user: HUserDocument
    ) {
        return this._productService.addToWishList(id, user)
    }
}
