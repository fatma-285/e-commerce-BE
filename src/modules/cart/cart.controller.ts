import { Body, Controller, Delete, Get, Param, ParseFilePipe, Patch, Post, Query, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Auth } from 'src/common/decorator/auth.decorator';
import { RoleEnum } from 'src/common/enum/user.enum';
import multer_cloud from 'src/common/utils/multer.cloud';
import type { HUserDocument } from 'src/DB/models/user.model';
import { User } from 'src/common/decorator/user.decorator';
import { CartService } from './cart.service';
import { createCartDto, updateProductQuantityDto } from './cart.dto';
import { Types } from 'mongoose';

@Controller('cart')
export class CartController {
    constructor(
        private readonly _cartService: CartService
    ) { }

    //*********************************Create Cart******************************** */
    @Post("add")
    @Auth({ access_roles: [RoleEnum.admin] })
    createCart(
        @Body() body: createCartDto,
        @User() user: HUserDocument
    ) {
        return this._cartService.createCart(body, user)
    }

    //*********************************Remove From Cart******************************** */
    @Delete("remove/:productId")
    @Auth({ access_roles: [RoleEnum.admin] })
    removeFromCart(
        @Param('productId') productId: Types.ObjectId,
        @User() user: HUserDocument
    ) {
        return this._cartService.removeFromCart(productId, user)
    }

    //*********************************Remove From Cart******************************** */
    @Patch("update")
    @Auth({ access_roles: [RoleEnum.admin] })
    updateProductQuantity(
        @Body() body: updateProductQuantityDto,
        @User() user: HUserDocument
    ) {
        return this._cartService.updateProductQuantity(body, user)
    }


}
