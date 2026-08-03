import { Body, Controller, Get, Post, UsePipes, ValidationPipe } from "@nestjs/common";
import { UserService } from "./user.service";
import { ConfirmEmailDto, CreateUserDto, ResendOtpDto, SignInDto } from "./dto/createUser.dto";

@Controller('users')
export class UsersController {
    constructor(private readonly userService: UserService) { }
    @Get()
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
    resendOtp(@Body() body:ResendOtpDto) {
       return this.userService.resendOtp(body); 
    }
   
    @Post("confirmEmail")
    confirmEmail(@Body() body: ConfirmEmailDto) {
       return this.userService.confirmEmail(body); 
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