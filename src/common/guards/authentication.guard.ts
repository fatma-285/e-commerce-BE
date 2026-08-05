
import { Injectable, CanActivate, ExecutionContext, BadRequestException, HttpException } from '@nestjs/common';
import { Observable } from 'rxjs';
import TokenService from '../services/token.service';
import { Reflector } from '@nestjs/core';
import { tokenEnum } from '../enum/token.enum';
import { token_type_key } from '../decorator/auth.decorator';

@Injectable()
export class AuthenticationGuard implements CanActivate {

    constructor(
        private reflector: Reflector,
        private readonly _tokenService: TokenService
    ) { }
    async canActivate(context: ExecutionContext,): Promise<boolean> {

        const tokenType = this.reflector.get(token_type_key, context.getHandler());
        console.log({tokenType});
        
        let req: any
        let authorization: string = "";
        if (context.getType() === 'http') {
            req = context.switchToHttp().getRequest()
            authorization = req.headers.authorization;
        }
        else if (context.getType() === 'rpc') {
            //   req= context.switchToRpc().getContext()
            //authorization = request.headers.authorization;
        } else if (context.getType() === 'ws') {
            //   req = context.switchToWs().getClient()
            //authorization = request.headers.authorization;
        }

        if (!authorization) {
            throw new Error("token not found", { cause: 401 });
        }
        const [prefix, token] = authorization.split(" ");
        if (!prefix) {
            throw new BadRequestException("invalid token prefix..")
        }
        if (!token) {
            throw new BadRequestException("invalid token ..")
        }

        const { ACCESS_SECRET_KEY, REFRESH_SECRET_KEY } = await this._tokenService.getSignature(prefix);
        let secret = tokenType == tokenEnum.access_token ? ACCESS_SECRET_KEY : REFRESH_SECRET_KEY;

        try {
            var { user, decoded } = await this._tokenService.DecodedToken_and_FetchUser(token, secret);
        } catch (error) {
            throw new HttpException({message:"invalid token ..",error}, 401);
        }

        req.user = user;
        req.decoded = decoded;
        return true;
    }
}
