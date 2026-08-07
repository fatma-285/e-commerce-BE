import type { Model } from "mongoose";
import BaseRepository from "./BaseRepository.js";
import { InjectModel } from "@nestjs/mongoose";
import { ConflictException, Injectable } from "@nestjs/common";
import { Brand } from "../models/brand.model.js";

@Injectable()
class BrandRepository extends BaseRepository<Brand> {
    constructor(@InjectModel(Brand.name) protected model: Model<Brand>) {
        super(model)
    }

    async brandExist(name: string) {
        const brand = await this.findOne({ filter: { name } })
        if (brand) {
            throw new ConflictException("brand already exists")
        }
        return brand
    }
}

export default BrandRepository