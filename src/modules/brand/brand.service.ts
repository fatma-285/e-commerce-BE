import { BadGatewayException, BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import BrandRepository from 'src/DB/repositories/brand.repository';
import { createBrandDto, QueryDto, updateBrandDto } from './brand.dto';
import type { HUserDocument } from 'src/DB/models/user.model';
import { S3Service } from 'src/common/services/s3.service';
import { Types } from 'mongoose';

@Injectable()
export class BrandService {

    constructor(
        private readonly _brandRepo: BrandRepository,
        private readonly _s3Service: S3Service
    ) { }

    //*********************************Create Prand******************************** */

    async createBrand(body: createBrandDto, file: Express.Multer.File, user: HUserDocument) {
        const { name, slogan } = body

        await this._brandRepo.brandExist(name)

        const logo = await this._s3Service.uploadFile({
            file,
            path: "brands",
        })

        const brand = await this._brandRepo.create({
            name,
            slogan,
            logo,
            createdBy: user._id
        })

        if (!brand) {
            await this._s3Service.deleteFile(logo);
            throw new BadGatewayException("fail to create Brand")
        }

        return brand;
    }

    //*********************************Update Prand******************************** */

    async updateBrand(body: updateBrandDto, brandId: Types.ObjectId, user: HUserDocument) {
        const { name, slogan } = body

        const brand = await this._brandRepo.findOne({ filter: { _id: brandId } });
        if (!brand) {
            throw new BadRequestException("Brand not found")
        }

        if (name && name === brand.name) {
            throw new BadRequestException("make any change to update")
        }

        if (name && await this._brandRepo.findOne({ filter: { name } })) {
            throw new ConflictException("brand name already exists")
        }

        const updated = await this._brandRepo.findOneAndUpdate({
            filter: { _id: brand.id },
            update: {
                ...(name ? { name } : undefined),// if name is not null then update name
                ...(slogan ? { slogan } : undefined),
                updatedBy: user._id
            }
        })
        return updated;
    }

    //*********************************Get All Prands******************************** */

    async getAllBrands(query: QueryDto) {
        const { limit, page, search } = query
        const brands = await this._brandRepo.paginate({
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

        return brands
    }
}
