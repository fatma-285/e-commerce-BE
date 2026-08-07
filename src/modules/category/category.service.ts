import { BadGatewayException, BadRequestException, ConflictException, Injectable, Body } from '@nestjs/common';
import { S3Service } from 'src/common/services/s3.service';
import { Category } from 'src/DB/models/category.model';
import CategoryRepository from 'src/DB/repositories/category.repository';
import { createCategoryDto, IdDto, QueryDto, updateCategoryDto } from './category.dto';
import { HUserDocument } from 'src/DB/models/user.model';
import BrandRepository from 'src/DB/repositories/brand.repository';
import { Types } from 'mongoose';

@Injectable()
export class CategoryService {
    constructor(
        private readonly _catRepo: CategoryRepository,
        private readonly _brandRepo: BrandRepository,
        private readonly _s3Service: S3Service
    ) { }

    //*********************************Create Category******************************** */

    async createcategory(body: createCategoryDto, file: Express.Multer.File, user: HUserDocument) {
        const { name, brands } = body

        await this._catRepo.categoryExist(name)

        const strictIds = ([...new Set(brands || [])] as any).map(id => Types.ObjectId.createFromHexString(id))

        if (brands && (await this._brandRepo.find({ filter: { _id: { $in: strictIds } } })).length != strictIds.length) {
            throw new ConflictException("invalid brand ids")
        }
        const image = await this._s3Service.uploadFile({
            file,
            path: "categories",
        })

        const category = await this._catRepo.create({
            name,
            brands: strictIds,
            image,
            createdBy: user._id
        })

        if (!category) {
            await this._s3Service.deleteFile(image);
            throw new BadGatewayException("fail to create category")
        }

        return category;
    }

    //*********************************Update Category******************************** */

    async updateCategory(body: updateCategoryDto, categoryId: Types.ObjectId, user: HUserDocument) {

        const { name, brands } = body

        const category = await this._catRepo.findOne({ filter: { _id: categoryId } });
        if (!category) {
            throw new BadRequestException("category not found")
        }

        if (name && name === category.name) {
            throw new BadRequestException("make any change to update")
        }

        if (name && await this._catRepo.findOne({ filter: { name } })) {
            throw new ConflictException("category name already exists")
        }

        const updated = await this._catRepo.findOneAndUpdate({
            filter: { _id: category.id },
            update: {
                ...(name ? { name } : undefined),// if name is not null then update name
                updatedBy: user._id
            }
        })
        return updated;
    }

    //*********************************Get All Categories******************************** */

    async getAllCategories(query: QueryDto) {
        const { limit, page, search } = query
        const categories = await this._brandRepo.paginate({
            page,
            limit,
            sort: { createdAt: -1 },
            populate: "createdBy",
            search: search ? {
                $or: [
                    { name: { $regex: search, $options: "i" } },
                    { slogan: { $regex: search, $options: "i" } }
                ]
            } : {}
        })

        return categories
    }

    //*********************************Delete Category******************************** */

    async deleteCategory(params:IdDto, user: HUserDocument){
     const {id} = params

     const category = await this._catRepo.findOne({filter:{_id:id}});
     
     if(!category){
        throw new BadRequestException("category not found")
     }
     const deleted = await this._catRepo.findOneAndDelete({
        filter:{_id:category.id},
        
     })
     if(!deleted){
        throw new BadGatewayException("fail to delete category")
     }
     return deleted
    }
}
