import type { Model } from "mongoose";
import BaseRepository from "./BaseRepository.js";
import { InjectModel } from "@nestjs/mongoose";
import { ConflictException, Injectable } from "@nestjs/common";
import { Category } from "../models/category.model.js";

@Injectable()
class CategoryRepository extends BaseRepository<Category> {
    constructor(@InjectModel(Category.name) protected model: Model<Category>) {
        super(model)
    }
    async categoryExist(name: string) {
        const category = await this.findOne({ filter: { name } })
        if (category) {
            throw new ConflictException(`${name} category already exists` )
        }
        return category
    }
}

export default CategoryRepository