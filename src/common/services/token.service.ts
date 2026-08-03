import {  Injectable } from "@nestjs/common";
import { JwtService, JwtSignOptions, JwtVerifyOptions } from "@nestjs/jwt";
import { type JwtPayload } from "jsonwebtoken";

@Injectable()
class TokenService {
    constructor(
        private jwtService:JwtService
    ) { }


    generateToken = ({
        payload,
        options = {}
    }: {
        payload: any,
        options?: JwtSignOptions
    }): Promise<string>=> {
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
}
export default TokenService