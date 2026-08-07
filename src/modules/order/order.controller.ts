import { Body, Controller, Get, Post } from '@nestjs/common';
import { Auth } from 'src/common/decorator/auth.decorator';
import { RoleEnum } from 'src/common/enum/user.enum';
import { createOrderDto } from './order.dto';
import { User } from 'src/common/decorator/user.decorator';
import type { HUserDocument } from 'src/DB/models/user.model';
import { OrderService } from './order.service';

@Controller('order')
export class OrderController {
    constructor(
        private readonly _orderService: OrderService
    ){}


     @Post("create")
    @Auth({ access_roles: [RoleEnum.admin] })
    createOrder(
        @Body() body: createOrderDto,
        @User() user: HUserDocument
    ) {
        return this._orderService.createOrder(body, user)
    }

    @Get()
    @Auth({ access_roles: [RoleEnum.admin] })
    getOrders() {
        return this._orderService.getAllOrders()
    }
}
