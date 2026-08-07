import { Body, Controller, Get, Patch, Post, SetMetadata, UploadedFile, UploadedFiles, UseGuards, UseInterceptors, UsePipes, ValidationPipe } from "@nestjs/common";
import { UserService } from "./user.service";
import { ConfirmEmailDto, CreateUserDto, ForgotPasswordDto, ResendOtpDto, ResetPasswordDto, SignInDto, UpdatePasswordDto } from "./dto/user.dto";
import { AuthenticationGuard } from "src/common/guards/authentication.guard";
import { AccessRoles, Auth, TokenType } from "src/common/decorator/auth.decorator";
import { AuthorizationGuard } from "src/common/guards/authorization.guard";
import { RoleEnum } from "src/common/enum/user.enum";
import type { HUserDocument } from "src/DB/models/user.model";
import { User } from "src/common/decorator/user.decorator";
import { tokenEnum } from "src/common/enum/token.enum";
import { FileFieldsInterceptor, FileInterceptor, FilesInterceptor } from "@nestjs/platform-express";
import multer_cloud from "src/common/utils/multer.cloud";
import { multer_enum, Store_Enum } from "src/common/enum/multer.enum";

@Controller('users')
export class UsersController {
    constructor(private readonly userService: UserService) { }
    @Get()
    @TokenType()
    @AccessRoles([RoleEnum.user])
    @UseGuards(AuthenticationGuard, AuthorizationGuard)
    getUsers() {
        return this.userService.getUsers();
    }

    @Post("signUp")
    signUp(@Body() body: CreateUserDto) {
        return this.userService.signUp(body);
    }

    @Post("signIn")
    signIn(@Body() body: SignInDto) {
        return this.userService.signIn(body);
    }

    @Post("resendOtp")
    resendOtp(@Body() body: ResendOtpDto) {
        return this.userService.resendOtp(body);
    }

    @Post("confirmEmail")
    confirmEmail(@Body() body: ConfirmEmailDto) {
        return this.userService.confirmEmail(body);
    }

    @Post("forgotPassword")
    forgotPassword(@Body() body: ForgotPasswordDto) {
        return this.userService.forgotPassword(body);
    }

    @Post("resetPassword")
    resetPassword(@Body() body: ResetPasswordDto) {
        return this.userService.resetPassword(body);
    }

    @Patch("updatePassword")
    @Auth({
        token_type: tokenEnum.access_token,
        access_roles: [RoleEnum.user],
    })
    updatePassword(
        @User() user: HUserDocument,
        @Body() body: UpdatePasswordDto,
    ) {
        return this.userService.updatePassword(user, body);
    }

    @Get("/profile")
    @Auth({ token_type: tokenEnum.access_token, access_roles: [RoleEnum.user] })
    getProfile(@User() user: HUserDocument) {
        return { user }
    }

    @Post("/uploadProfileImage")
    @UseInterceptors(FileInterceptor("attachment", multer_cloud({ store_type: Store_Enum.disk })))
    uploadProfileImage(@UploadedFile() file: Express.Multer.File) {
        return this.userService.uploadProfileImage(file)
    }


    //******************************************************************************************* */

    @Post("/upload")
    @UseInterceptors(FileInterceptor("attachment", multer_cloud({ store_type: Store_Enum.disk })))
    uploadFile(@UploadedFile() file: Express.Multer.File[]) {
        return file
    }

    @Post("/uploadMany")
    @UseInterceptors(FilesInterceptor("attachments", 2, multer_cloud({ store_type: Store_Enum.disk })))
    uploadFiles(@UploadedFiles() files: Express.Multer.File[]) {
        return files
    }

    @Post("/uploadDiffMany")
    @UseInterceptors(FileFieldsInterceptor(
        [
            { name: "avatar", maxCount: 2 },
            { name: "cover", maxCount: 1 }
        ],
        multer_cloud({ store_type: Store_Enum.disk })))
    uploadDiffFiles(@UploadedFiles() files: { avatar: Express.Multer.File[], cover: Express.Multer.File[] }) {
        return files
    }
}

// @Post()
// // @UsePipes(new ValidationPipe({
// //         whitelist: true,
// //         forbidNonWhitelisted: true,
// //         // stopAtFirstError: true,
// //         // disableErrorMessages: true,
// //         // dismissDefaultMessages: true,
// //         // errorHttpStatusCode: 400,
// //         // skipMissingProperties: true,
// //         //skipNullProperties: true,
// //     }))
// createUser(
//     @Body() body: CreateUserDto
// ): any {
//     return body
//     // return this.userService.createUser();
// }