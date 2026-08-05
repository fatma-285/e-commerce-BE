import { BadRequestException, ConflictException, Injectable } from "@nestjs/common";
import UserRepository from 'src/DB/repositories/user.repository';
import { ConfirmEmailDto, CreateUserDto, ResendOtpDto, SignInDto } from "./dto/createUser.dto";
import { Compare, Hash } from "src/common/utils/security/hash.security";
import { encrypt } from "src/common/utils/security/encrypt.security";
import { generateOtp, sendEmail } from "src/common/utils/email/send-email";
import { eventEmitter } from "src/common/utils/email/email.events";
import { emailEnum } from "src/common/enum/email.enum";
import { emailTemplete } from "src/common/utils/email/email.templete";
import RedisService from "src/common/services/redis.service";
import { randomUUID } from "crypto";
import { RoleEnum } from "src/common/enum/user.enum";
import TokenService from "src/common/services/token.service";
import { S3Service } from "src/common/services/s3.service";

@Injectable()
export class UserService {
    constructor(
        private readonly userRepository: UserRepository,
        private readonly _redisService: RedisService,
        private readonly _tokenService: TokenService,
        private readonly _s3Service: S3Service,
    ) { }

    async getUsers() {
        return await this.userRepository.find({})
    }

    async signUp(body: CreateUserDto) {
        const { userName, email, age, password, cPassword, phone, gender } = body
        const emailExist = await this.userRepository.userExist(email)
        if (emailExist) {
            throw new ConflictException("email already exists")
        }
        const user = await this.userRepository.create({
            userName,
            email,
            age,
            password,
            phone: encrypt(phone),
            gender
        })
        const otp = generateOtp()
        await sendEmail({
            to: email,
            subject: "verify your email",
            html: emailTemplete((await otp).toString(), userName)
        })
        await this._redisService.set({ key: this._redisService.otp_key({ email }), value: Hash({ plainText: `${otp}` }), ttl: 60 * 2 })
        await this._redisService.set({ key: this._redisService.max_otp_key(email), value: "1", ttl: 60 * 30 })

        return { message: "user created successfully", data: { user } }
    }

    async signIn(body: SignInDto) {
        const { email, password } = body
        if (!email || !password) {
            throw new BadRequestException("all fields are required..")
        }
        const user = await this.userRepository.findOne({
            filter: {
                email,
                //  confirmed: true
            }
        })
        if (!user) {
            await this._redisService.del(this._redisService.login_key(email))
            throw new BadRequestException("user not found..🤷")
        }

        // if (!user!.confirmed) {
        //     throw new BadRequestException("user not confirmed..")
        // }

        if (!Compare({ plainText: password, cipherText: user!.password })) {
            throw new BadRequestException("wrong password..")
        }
        const jwtid = randomUUID();

        const access_token = await this._tokenService.generateToken({
            payload: { id: user._id, email: user.email, role: user.role },
            options: {
                secret: user.role === RoleEnum.user ? process.env.SECRET_KEY_USER! : process.env.SECRET_KEY_ADMIN!,
                expiresIn: "1d",
                jwtid
            }
        });
        const refresh_token = await this._tokenService.generateToken({
            payload: { id: user._id, email: user.email, role: user.role },
            options: {
                secret: user.role === RoleEnum.user ? process.env.REFRESH_SECRET_KEY_USER! : process.env.REFRESH_SECRET_KEY_ADMIN!,
                expiresIn: "1y",
                jwtid
            }

        });

        return { status: 200, message: "login successfully", data: { access_token, refresh_token } }
    }

    async confirmEmail(body: ConfirmEmailDto) {
        {
            const { otp, email } = body;
            if (!email || !otp) {
                throw new BadRequestException("all fields are required..")
            }
            
            const otpValue = await this._redisService.get(this._redisService.otp_key({ email, subject: emailEnum.confirmEmail }))
            console.log({otpValue});
            
            if (!otpValue) {
                throw new BadRequestException("otp expired..")
            }
            if (!Compare({ plainText: otp, cipherText: otpValue })) {
                throw new BadRequestException("wrong otp..")
            }
            const user = await this.userRepository.findOneAndUpdate({
                filter: { email, confirmed: { $exists: false } },
                update: { confirmed: true }
            })
            await this._redisService.del(this._redisService.otp_key({ email }))
            return { status: 200, message: "email confirmed successfully..👌", data: { user } }
        }
    }

    async sendEmailOtp({ email, fullName }: { email: string, fullName: string }) {
        const isBlocked = await this._redisService.ttl(this._redisService.block_otp_key(email)) as number
        if (isBlocked && isBlocked > 0) {
            await this._redisService.del(this._redisService.max_otp_key(email))
            throw new BadRequestException(`otp blocked for ${isBlocked} seconds`)
        }
        await this._redisService.del(this._redisService.block_otp_key(email))
        const ttlSent = await this._redisService.ttl(this._redisService.otp_key({ email })) as number
        if (ttlSent && ttlSent > 0) {
            throw new BadRequestException(`otp sent recently, wait for ${ttlSent} seconds`)
        }

        const maxOtp = Number(await this._redisService.get(this._redisService.max_otp_key(email)))||0
        if (maxOtp >= 3) {
            await this._redisService.set({ key: this._redisService.block_otp_key(email), value: "1", ttl: 60 })
            throw new Error("otp limit exceeded..", { cause: 400 })
        }

        const otp = await generateOtp()
        await sendEmail({
            to: email,
            subject: "welcome to E-commerce app",
            html: emailTemplete(otp.toString(), fullName),
        })
        await this._redisService.set({ key: this._redisService.otp_key({ email }), value: Hash({ plainText: `${otp}` }), ttl: 60 * 2 })
        await this._redisService.incr(this._redisService.max_otp_key(email),60*2)
    }

    async resendOtp(body: ResendOtpDto) {
        try {
            const { email } = body;
            if (!email) {
                throw new BadRequestException("email is required..")
            }

            const user = await this.userRepository.findOne({ filter: { email } })
            if (!user) {
                throw new BadRequestException("user not found..")
            }
            if (user.confirmed) {
                throw new BadRequestException("user already confirmed..")
            }

            await this.sendEmailOtp({ email, fullName: user.userName });

            return { status: 200, message: "otp sent successfully..👌" }
        } catch (error: any) {
            throw new BadRequestException(error.message)
        }
    }

    async uploadProfileImage(file:Express.Multer.File){

        return this._s3Service.uploadFile({
            file,
            path:"users/profile-image",
        })
    }


    // signUpWithGmail = async (req: Request, res: Response, next: NextFunction) => {
    //     try {
    //         const { idToken } = req.body;
    //         console.log({ idToken });
    //         const client = new OAuth2Client();
    //         const ticket = await client.verifyIdToken({
    //             idToken,
    //             audience: CLIENT_ID!,
    //         });
    //         const payload = ticket.getPayload();
    //         console.log(payload);
    //         if (!payload) {
    //             throw new appError("invalid google token", 401);
    //         }
    //         const { email, given_name, family_name, email_verified } = payload as TokenPayload;

    //         if (!email) {
    //             throw new appError("email not found in google payload", 400);
    //         }
    //         let user = await this._userRepo.findOne({ filter: { email } });

    //         if (!user) {
    //             //register
    //             user = await this._userRepo.create({
    //                 email,
    //                 firstName: given_name,
    //                 lastName: family_name,
    //                 confirmed: email_verified,
    //                 provider: ProviderEnum.google
    //             } as Partial<IUser>);
    //         }
    //         //login
    //         if (user.provider !== ProviderEnum.google) {
    //             throw new Error("provider is not google", { cause: 400 })
    //         }
    //         const access_token = this._tokenService.generateToken({
    //             payload: { id: user._id, email: user.email, role: user.role },
    //             secret_key: user.role === RoleEnum.user ? SECRET_KEY_USER! : SECRET_KEY_ADMIN!,
    //             options: {
    //                 expiresIn: "1d",
    //             }
    //         });
    //         successResponse({ res, message: "user logged in successfully..👌", data: { access_token } })
    //     } catch (error: any) {
    //         throw new appError(error.message, error.cause)
    //     }
    // }


    // forgetPassword = async (req: Request, res: Response, next: NextFunction) => {
    //     try {
    //         const { email }: IForgetPasswordType = req.body;

    //         const user = await this._userRepo.findOne({ filter: { email } });
    //         if (!user) {
    //             throw new Error("user not found..🤷", { cause: 400 })
    //         }

    //         const passwordOtp = await generateOtp();

    //         await sendEmail({
    //             to: email,
    //             subject: "forgot password otp!",
    //             html: `<h1> your otp is ${passwordOtp}</h1>`,
    //             attachments: []
    //         })

    //         await this._redisService.set({
    //             key: this._redisService.password_otp_key(email),
    //             value: Hash({ plainText: `${passwordOtp}` }),
    //             ttl: 60 * 60
    //         })

    //         successResponse({ res, message: "otp sent to email successfully..👌" })
    //     } catch (error: any) {
    //         throw new appError(error.message, error.cause)
    //     }
    // }

    // resetPassword = async (req: Request, res: Response, next: NextFunction) => {
    //     try {
    //         const { email, otp, password }: IResetPasswordType = req.body;

    //         const user = await this._userRepo.findOne({ filter: { email } });
    //         if (!user) {
    //             throw new Error("user not found..🤷", { cause: 400 })
    //         }

    //         const otp_password = await this._redisService.get(this._redisService.password_otp_key(email));
    //         if (!otp_password) {
    //             throw new Error("otp expired..", { cause: 400 })
    //         }

    //         if (!Compare({ plainText: String(otp), cipherText: String(otp_password) })) {
    //             throw new Error("wrong otp..", { cause: 400 })
    //         }

    //         const hash = Hash({ plainText: password });

    //         user.password = hash;

    //         await user.save();

    //         await this._redisService.del(this._redisService.password_otp_key(email));
    //         successResponse({ res })
    //     } catch (error: any) {
    //         throw new appError(error.message, error.cause)
    //     }
    // }

    // updatePassword = async (req: Request, res: Response, next: NextFunction) => {
    //     let { oldPassword, newPassword, confirmPassword }: IChangePasswordType = req.body;
    //     if (!req.user) {
    //         throw new appError("unauthorized", 401);
    //     }
    //     if (!Compare({ plainText: oldPassword, cipherText: req.user.password })) {
    //         throw new Error("wrong old password..", { cause: 400 })
    //     }

    //     const hash = Hash({ plainText: newPassword });

    //     req.user.password = hash;
    //     req.user.changeCredentials = new Date();
    //     await req.user.save();

    //     successResponse({ res })
    // }

    // getProfile = async (req: Request, res: Response, next: NextFunction) => {
    //     const user=await this._userRepo.findOne({
    //         filter:{_id:req.user?._id as Types.ObjectId},
    //         options:{
    //             populate:[
    //                 {
    //                     path:"friends"
    //                 }
    //             ]
    //         }
    //     })
    //     successResponse({ res, status: 200, message: "user fetched successfully..👌", data: {user} })

    // }
}