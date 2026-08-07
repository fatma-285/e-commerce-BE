import { payment_method, payment_status } from './../../common/enum/order.enum';
import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import CartRepository from 'src/DB/repositories/cart.repository';
import OrderRepository from 'src/DB/repositories/order.repository';
import UserRepository from 'src/DB/repositories/user.repository';
import { createOrderDto } from './order.dto';
import { HUserDocument } from 'src/DB/models/user.model';
import ProductRepository from 'src/DB/repositories/product.repository';
import CouponRepository from 'src/DB/repositories/coupon.repository';

@Injectable()
export class OrderService {
    constructor(
        private readonly _orderRepo: OrderRepository,
        private readonly _cartRepo: CartRepository,
        private readonly _productRepo: ProductRepository,
        private readonly _userRepo: UserRepository,
        private readonly _couponRepo: CouponRepository

    ) { }

    // *********************************Create Order******************************** */
    async createOrder(body: createOrderDto, user: HUserDocument) {
        const { address, phone, couponCode, paymentMethod } = body

        let coupon;
        if (couponCode) {
            coupon = await this._couponRepo.findOne({ filter: { code: couponCode.toLocaleLowerCase() } })
            if (!coupon) {
                throw new ConflictException("coupon not exist or already used")
            }
        }

        const cart = await this._cartRepo.findOne({ filter: { createdBy: user._id } })
        if (!cart || !cart?.products?.length) {
            throw new BadRequestException("cart not found")
        }

        for (const product of cart.products) {
            const productExist = await this._productRepo.findOne({
                filter: {
                    _id: product.productId,
                    stock: { $gte: product.quantity }
                }
            })
            if (!productExist) {
                throw new BadRequestException("product out of stock")
            }
        }

        const order = await this._orderRepo.create({
            userId: user._id,
            coupon: couponCode ? coupon._id : undefined,
            address,
            phone,
            cart: cart._id,
            totalPrice: couponCode ? cart.subTotal - (cart.subTotal * (coupon.amount / 100)) : cart.subTotal,
            paymentMethod,
            status: paymentMethod === payment_method.cash ? payment_status.paid : payment_status.pending,

        })

        if (!order) {
            throw new BadRequestException("failed to create order")
        }

        for (const product of cart.products) {
            await this._productRepo.findOneAndUpdate({
                filter: { _id: product.productId },
                update: { $inc: { stock: -product.quantity } }
            })
        }

        if (couponCode) {
            await this._couponRepo.findOneAndUpdate({
                filter: { _id: coupon._id },
                update: { $push: { usedBy: user._id } }
            })
        }

        await this._cartRepo.findOneAndUpdate({
            filter: { createdBy: user._id },
            update: {
                products: []
            }
        })

        return order
    }

    //*******************************Get All Orders******************************* */
    async getAllOrders(){
        return this._orderRepo.find({})
    }
}


