import { BadRequestException, Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import TokenService from '../services/token.service';

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(
    private readonly _tokenService: TokenService
  ) { }

  async use(req: Request, res: Response, next: NextFunction) {
    console.log(req.headers.authorization);
    const { authorization } = req.headers;

    if (!authorization) {
      return next(new Error("token not found", { cause: 401 }));
    }
    const [prefix, token] = authorization.split(" ");
    if (!prefix) {
      throw new BadRequestException("invalid token prefix..")
    }
    if (!token) {
      throw new BadRequestException("invalid token ..")
    }

    const { ACCESS_SECRET_KEY, REFRESH_SECRET_KEY } = await this._tokenService.getSignature(prefix);
    // let secret_key = tokenType == tokenEnum.access_token ? ACCESS_SECRET_KEY : REFRESH_SECRET_KEY;


    const { user, decoded } = await this._tokenService.DecodedToken_and_FetchUser(token, ACCESS_SECRET_KEY);

    req.user = user;
    req.decoded = decoded;
    next();
  }
}
