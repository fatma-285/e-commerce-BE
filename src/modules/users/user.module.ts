import { Jwt } from './../../../node_modules/@types/jsonwebtoken/index.d';
import { Module } from "@nestjs/common";
import { UsersController } from "./user.controller";
import { UserService } from "./user.service";
import { UserModel } from "src/DB/models/user.model";
import UserRepository from "src/DB/repositories/user.repository";
import RedisService from "src/common/services/redis.service";
import { RedisModule } from "src/common/redis/redis.module";
import TokenService from "src/common/services/token.service";
import { JwtService } from '@nestjs/jwt';

@Module({
    imports: [UserModel,RedisModule],
    controllers: [UsersController],
    providers: [
        UserService,
        UserRepository,
        RedisService,
        TokenService,
        JwtService
    ],
    exports: [],
})
export class UserModule {}