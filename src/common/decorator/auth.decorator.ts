import { SetMetadata, UseGuards } from "@nestjs/common"
import { tokenEnum } from "../enum/token.enum"
import { RoleEnum } from '../enum/user.enum';
import { applyDecorators } from '@nestjs/common';
import { AuthenticationGuard } from "../guards/authentication.guard";
import { AuthorizationGuard } from "../guards/authorization.guard";

export const token_type_key = "token_type_key";
export const access_roles_key = "access_roles_key"

export const TokenType = (token_type: tokenEnum = tokenEnum.access_token) => {
    return SetMetadata(token_type_key, token_type)
}

export const AccessRoles = (access_roles: RoleEnum[]) => {
    return SetMetadata(access_roles_key, access_roles)
}



export function Auth({ token_type, access_roles }: { token_type?: tokenEnum.access_token, access_roles: RoleEnum[] }) {
    return applyDecorators(
        TokenType(token_type),
        AccessRoles(access_roles),
        UseGuards(AuthenticationGuard, AuthorizationGuard)
    );
}
