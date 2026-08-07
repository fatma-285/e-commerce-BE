import type { Model } from "mongoose";
import BaseRepository from "./BaseRepository.js";
import { User } from "../models/user.model.js";
import { InjectModel } from "@nestjs/mongoose";
import { ConflictException, Injectable } from "@nestjs/common";

@Injectable()
class UserRepository extends BaseRepository<User> {
    constructor(@InjectModel(User.name) protected model:Model<User>) {
        super(model)
    }

    async userExist(email: string) {
        const user = await this.findOne({filter: { email }} )
        if (user) {
            throw new ConflictException("email already exists")
        }
        return user
    }

}

export default UserRepository