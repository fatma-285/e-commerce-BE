import { Jwt } from './../../../node_modules/@types/jsonwebtoken/index.d';
import { MiddlewareConsumer, Module, NestModule, RequestMethod } from "@nestjs/common";
import { UsersController } from "./user.controller";
import { UserService } from "./user.service";
import { UserModel } from "src/DB/models/user.model";
import UserRepository from "src/DB/repositories/user.repository";
import RedisService from "src/common/services/redis.service";
import { RedisModule } from "src/common/redis/redis.module";
import TokenService from "src/common/services/token.service";
import { JwtService } from '@nestjs/jwt';
import { S3Service } from 'src/common/services/s3.service';

@Module({
    imports: [
        UserModel,
        RedisModule,
    ],
    controllers: [UsersController],
    providers: [
        UserService,
        UserRepository,
        RedisService,
        TokenService,
        JwtService,
        S3Service
    ],
    exports: [],
})
export class UserModule { }
// export class UserModule implements NestModule {
//     configure(consumer: MiddlewareConsumer) {
//         consumer
//             .apply(AuthMiddleware)
//             //   .forRoutes('users');
//             // .exclude(
//             //     {path:'users',method: RequestMethod.GET},
//             // )
//             .forRoutes(
//                 // {path:'users/*demo',method: RequestMethod.ALL}
//                 UsersController
//             );
//     }
// }