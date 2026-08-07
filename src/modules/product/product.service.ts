import { BadGatewayException, BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { createProductDto, updateProductDto } from './product.dto';
import { HUserDocument } from 'src/DB/models/user.model';
import { Types } from 'mongoose';
import { S3Service } from 'src/common/services/s3.service';
import BrandRepository from 'src/DB/repositories/brand.repository';
import CategoryRepository from 'src/DB/repositories/category.repository';
import { file } from 'zod';
import ProductRepository from 'src/DB/repositories/product.repository';
import { QueryDto, updateBrandDto } from '../brand/brand.dto';
import UserRepository from 'src/DB/repositories/user.repository';

@Injectable()
export class ProductService {
    constructor(
        private readonly _userRepo: UserRepository,
        private readonly _catRepo: CategoryRepository,
        private readonly _brandRepo: BrandRepository,
        private readonly _s3Service: S3Service,
        private readonly _productRepo: ProductRepository,

    ) { }

    //*********************************Create Product******************************** */

    async createProduct(
        body: createProductDto,
        files: {
            mainImage: Express.Multer.File[], subImages: Express.Multer.File[]
        },
        user: HUserDocument) {
        let { name, description, brandId, categoryId, price, stock, discount } = body

        if (!await this._brandRepo.findOne({ filter: { _id: brandId } })) {
            throw new NotFoundException("brand not found")
        }

        if (!await this._catRepo.findOne({ filter: { _id: categoryId } })) {
            throw new NotFoundException("category not found")
        }

        let pricePre = price - (price * ((discount || 0) / 100))

        const mainImage = await this._s3Service.uploadFile({
            file: files.mainImage[0],
            path: "products/main-image",
        })

        let subImages;
        if (files.subImages) {
            subImages = await this._s3Service.uploadFiles({
                files: files.subImages,
                path: "products/sub-images",
            })
        }

        const product = await this._productRepo.create({
            name,
            description,
            brandId,
            categoryId,
            price,
            pricePre,
            stock,
            discount,
            mainImage,
            subImages,
            createdBy: user._id
        })

        if (!product) {
            await this._s3Service.deleteFile(mainImage);
            if (subImages) {
                await this._s3Service.deleteFiles(subImages);
            }
            throw new BadGatewayException("fail to create product")
        }

        return product;
    }

    //*********************************Update Product******************************** */

    async updateProduct(body: updateProductDto, files: { mainImage: Express.Multer.File[], subImages: Express.Multer.File[] }, productId: Types.ObjectId, user: HUserDocument) {
        const { name, description, price, stock, discount, brandId, categoryId } = body

        const product = await this._productRepo.findOne({ filter: { _id: productId } });
        if (!product) {
            throw new BadRequestException("product not found")
        }

        if (brandId && !await this._brandRepo.findOne({ filter: { _id: brandId } })) {
            throw new NotFoundException("brand not found")
        }
        if (categoryId && !await this._catRepo.findOne({ filter: { _id: categoryId } })) {
            throw new NotFoundException("category not found")
        }

        if (price && discount) {
            product.pricePre = price - (price * ((discount || 0) / 100))
        } else if (price) {
            product.pricePre = price - (price * ((product.discount || 0) / 100))
        } else if (discount) {
            product.pricePre = product.price - (product.price * ((discount || 0) / 100))
        }

        let mainImage;
        if (files?.mainImage?.length) {
            mainImage = await this._s3Service.uploadFile({
                file: files.mainImage[0],
                path: "products/main-image",
            })
            await this._s3Service.deleteFile(product.mainImage);
        }
        let subImages;
        if (files?.subImages.length > 0) {
            subImages = await this._s3Service.uploadFiles({
                files: files.subImages,
                path: "products/sub-images",
            })
            // await this._s3Service.deleteFiles(product.subImages);
        }


        if (
            name && name === product.name ||
            description && description === product.description ||
            price && price === product.price ||
            stock && stock === product.stock ||
            discount && discount === product.discount ||
            brandId && brandId === product.brandId ||
            categoryId && categoryId === product.categoryId

        ) {
            throw new BadRequestException("make any change to update")
        }

        const updated = await this._productRepo.findOneAndUpdate({
            filter: { _id: product.id },
            update: {
                ...(name ? { name } : undefined),// if name is not null then update name
                ...(description ? { description } : undefined),
                ...(price ? { price } : undefined),
                ...(stock ? { stock } : undefined),
                ...(discount ? { discount } : undefined),
                ...(brandId ? { brandId } : undefined),
                ...(categoryId ? { categoryId } : undefined),
                mainImage,
                subImages,
                updatedBy: user._id
            }
        })
        return updated;
    }

    //*********************************Delete Product******************************** */

    async deleteProduct(id: Types.ObjectId, user: HUserDocument) {
        const product = await this._productRepo.findOne({ filter: { _id: id } });
        if (!product) {
            throw new NotFoundException("product not found")
        }
        const deleted = await this._productRepo.findOneAndDelete({ filter: { _id: id } });
        if (!deleted) {
            throw new BadGatewayException("fail to delete product")
        }
        await this._s3Service.deleteFile(product.mainImage);
        if (product.subImages) {
            await this._s3Service.deleteFiles(product.subImages);
        }
        return deleted
    }

    //*********************************Get All Products******************************** */

    async getAllProducts(query: QueryDto) {
        const { limit, page, search } = query
        const products = await this._productRepo.paginate({
            page,
            limit,
            sort: { createdAt: -1 },
            populate: "createdBy",
            search: search ? {
                $or: [
                    { name: { $regex: search, $options: "i" } },
                    { description: { $regex: search, $options: "i" } }
                ]
            } : {}
        })

        return products
    }

    //*********************************Add Product To WishList******************************** */
    async addToWishList(id: Types.ObjectId, user: HUserDocument) {

        const product = await this._productRepo.findOne({ filter: { _id: id } });
        if (!product) {
            throw new NotFoundException("product not found")
        }

        let isExist: boolean = false;
        const productExist = await this._userRepo.findOneAndUpdate({
            filter: {
                _id: user._id,
                wishList: { $in: [id] },
            },
            update: {
                $pull: {
                    wishList: id
                }
            }
        })

        if (!productExist) {
            await this._userRepo.findOneAndUpdate({
                filter: {
                    _id: user._id,
                },
                update: {
                    $addToSet: {
                        wishList: id
                    }
                }
            })
            isExist = true;
        }
        return isExist === true ? { message: "Product added to wishList" } : { message: "Product removed from wishList" }
    }
}
