import type { Model } from "mongoose";
import BaseRepository from "./BaseRepository.js";
import { InjectModel } from "@nestjs/mongoose";
import { ConflictException, Injectable } from "@nestjs/common";
import { Product } from "../models/product.model.js";

@Injectable()
class ProductRepository extends BaseRepository<Product> {
    constructor(@InjectModel(Product.name) protected model:Model<Product>) {
        super(model)
    }

}

export default ProductRepository