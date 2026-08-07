import { BadGatewayException, BadRequestException, ConflictException, Injectable, Body } from '@nestjs/common';
import { S3Service } from 'src/common/services/s3.service';
import { Category } from 'src/DB/models/category.model';
import CategoryRepository from 'src/DB/repositories/category.repository';
import { HUserDocument } from 'src/DB/models/user.model';
import BrandRepository from 'src/DB/repositories/brand.repository';
import { Types } from 'mongoose';
import CartRepository from 'src/DB/repositories/cart.repository';
import { createCartDto, updateProductQuantityDto } from './cart.dto';
import ProductRepository from 'src/DB/repositories/product.repository';
import UserRepository from 'src/DB/repositories/user.repository';

@Injectable()
export class CartService {
    constructor(
        private readonly _cartRepo: CartRepository,
        private readonly _userRepo: UserRepository,
        private readonly _productRepo: ProductRepository,
    ) { }

    //*********************************Create Category******************************** */

    async createCart(body: createCartDto, user: HUserDocument) {
        const { productId, quantity } = body;

        const product = await this._productRepo.findOne({
            filter: {
                _id: productId,
                stock: {
                    $gte: quantity
                }
            }
        })

        if (!product) {
            throw new BadRequestException("product not found or out of stock")
        }

        const cart = await this._cartRepo.findOne({
            filter: {
                createdBy: user._id
            }
        })

        if (!cart) {
            const newCart = await this._cartRepo.create({
                createdBy: user._id,
                products: [{
                    productId: product._id,
                    quantity,
                    finalPrice: product.pricePre
                }]
            })
            return newCart
        }

        const productExist = cart.products.find((product) => product.productId.toString() === productId.toString())
        if (productExist) {
            throw new BadRequestException("product already exist in cart")
        }

        cart.products.push({
            productId: product._id,
            quantity,
            finalPrice: product.pricePre
        })

        await cart.save()
        return cart
    }

    async removeFromCart(productId: Types.ObjectId, user: HUserDocument) {

        if (!await this._productRepo.findOne({ filter: { id: productId } })) {
            throw new BadRequestException("product not found")
        }

        const cart = await this._cartRepo.findOne({
            filter: {
                createdBy: user._id,
                // products:{$elemMatch:{productId:productId}}
                "products.productId":new Types.ObjectId(productId)
            }
        })
        if(!cart){
            throw new BadRequestException("cart not found or product not found in cart")
        }

        cart.products=cart.products.filter((product)=> product.productId.toString()!==productId.toString())
        await cart.save()

        return cart
    }

    async updateProductQuantity(body: updateProductQuantityDto, user: HUserDocument){
        const {productId,quantity}=body
          if (!await this._productRepo.findOne({ filter: { id: productId } })) {
            throw new BadRequestException("product not found")
        }

        const cart = await this._cartRepo.findOne({
            filter: {
                createdBy: user._id,
                // products:{$elemMatch:{productId:productId}}
                "products.productId":new Types.ObjectId(productId)
            }
        })
        if(!cart){
            throw new BadRequestException("cart not found or product not found in cart")
        }


        cart.products.find((product)=>{
            if( product.productId.toString()==productId.toString()){
                product.quantity+=quantity
                return product
            }
        })

        await cart.save()

        return cart
    }

}
