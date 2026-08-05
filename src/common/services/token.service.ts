import { BadRequestException, Injectable } from "@nestjs/common";
import { JwtService, JwtSignOptions, JwtVerifyOptions } from "@nestjs/jwt";
import { type JwtPayload } from "jsonwebtoken";
import RedisService from "./redis.service";
import UserRepository from "src/DB/repositories/user.repository";

@Injectable()
class TokenService {
    constructor(
        private jwtService: JwtService,
        private readonly _redisService: RedisService,
        private readonly _userRepo: UserRepository
    ) { }


    generateToken = ({
        payload,
        options = {}
    }: {
        payload: any,
        options?: JwtSignOptions
    }): Promise<string> => {
        return this.jwtService.signAsync(payload, options);
    }

    verifyToken = ({
        options,
        token,
    }: {
        options: JwtVerifyOptions,
        token: string,
    }): Promise<JwtPayload> => {
        return this.jwtService.verifyAsync(token, options);
    }

    async getSignature(prefix: string){
    let ACCESS_SECRET_KEY = "";
    let REFRESH_SECRET_KEY = "";

    if (prefix === process.env.PREFIX_ADMIN) {
        ACCESS_SECRET_KEY = process.env.SECRET_KEY_ADMIN!
        REFRESH_SECRET_KEY = process.env.REFRESH_SECRET_KEY_ADMIN!
    } else if (prefix === process.env.PREFIX_USER) {
        ACCESS_SECRET_KEY = process.env.SECRET_KEY_USER!
        REFRESH_SECRET_KEY = process.env.REFRESH_SECRET_KEY_USER!
    } else {
        throw new BadRequestException("invalid token prefix..")
    }

    return { ACCESS_SECRET_KEY, REFRESH_SECRET_KEY }
}

async DecodedToken_and_FetchUser(token: string, secret: string) {
    const decoded = await this.verifyToken({
        token,
        options: {
            secret
        }
    }) as any;

    if (!decoded || !decoded?.id) {
        throw new BadRequestException("invalid token payload..")
    }
    const user = await this._userRepo.findOne({ filter: { _id: decoded.id } });

    if (!user) {
        throw new BadRequestException("user not found..🤷")
    }
    if (!user?.confirmed) {
        throw new BadRequestException("user not confirmed..")
    }
    // if (user.changeCredentials?.getTime() > decoded.iat * 1000) {
    //     throw new BadRequestException("token expired..")})
    // }

    const revokeToken = await this._redisService.get(this._redisService.revoke_key({ userId: user._id, jti: decoded.jti }));
    if (revokeToken) {
        throw new BadRequestException("invalid token revoked..")
    }

    return { user, decoded }
}

}
export default TokenService