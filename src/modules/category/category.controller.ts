import { Body, Controller, Delete, Get, Param, ParseFilePipe, Patch, Post, Query, UploadedFile, UseInterceptors } from '@nestjs/common';
import { CategoryService } from './category.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { Auth } from 'src/common/decorator/auth.decorator';
import { RoleEnum } from 'src/common/enum/user.enum';
import multer_cloud from 'src/common/utils/multer.cloud';
import type { HUserDocument } from 'src/DB/models/user.model';
import { createCategoryDto, IdDto, QueryDto, updateCategoryDto } from './category.dto';
import { User } from 'src/common/decorator/user.decorator';

@Controller('category')
export class CategoryController {
    constructor(
        private readonly _categoryService: CategoryService
    ) { }

    //*********************************Create Category******************************** */
    @Post("create")
    @Auth({ access_roles: [RoleEnum.admin] })
    @UseInterceptors(FileInterceptor("attachment", multer_cloud()))
    createBrand(
        @Body() body: createCategoryDto,
        @UploadedFile(ParseFilePipe) file: Express.Multer.File,
        @User() user: HUserDocument
    ) {
        return this._categoryService.createcategory(body, file, user)
    }
    //*********************************Update Category******************************** */

    @Patch("update/:id")
    @Auth({ access_roles: [RoleEnum.admin] })
    updateCategory(
        @Param() params: IdDto,
        @Body() body: updateCategoryDto,
        @User() user: HUserDocument
    ) {
        return this._categoryService.updateCategory(body, params.id, user)
    }

    //*********************************Delete Category******************************** */

    @Delete("delete/:id")
    @Auth({ access_roles: [RoleEnum.admin] })
    deleteCategory(
        @Param() params: IdDto,
        @User() user: HUserDocument
    ) {
        return this._categoryService.deleteCategory( params, user)
    }

    //*********************************Get All Categories******************************** */
    @Get("all")
    getAllCategories(
        @Query() query: QueryDto
    ) {
        return this._categoryService.getAllCategories(query)
    }
}
