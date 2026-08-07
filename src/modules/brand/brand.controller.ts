import { Body, Controller, Get, Param, ParseFilePipe, Patch, Post, Query, UploadedFile, UseInterceptors } from '@nestjs/common';
import { BrandService } from './brand.service';
import { Auth } from 'src/common/decorator/auth.decorator';
import { RoleEnum } from 'src/common/enum/user.enum';
import { FileInterceptor } from '@nestjs/platform-express';
import multer_cloud from 'src/common/utils/multer.cloud';
import { User } from 'src/common/decorator/user.decorator';
import type { HUserDocument } from 'src/DB/models/user.model';
import { createBrandDto, IdDto, QueryDto, updateBrandDto } from './brand.dto';

@Controller('brand')
export class BrandController {

    constructor(
        private readonly _brandService: BrandService
    ) { }

    //*********************************Create Prand******************************** */

    @Post("create")
    @Auth({ access_roles: [RoleEnum.admin] })
    @UseInterceptors(FileInterceptor("attachment", multer_cloud()))
    createBrand(
        @Body() body: createBrandDto,
        @UploadedFile(ParseFilePipe) file: Express.Multer.File,
        @User() user: HUserDocument
    ) {
        return this._brandService.createBrand(body, file, user)
    }

    //*********************************Update Prand******************************** */

    @Patch("update/:id")
    @Auth({ access_roles: [RoleEnum.admin] })
    updateBrand(
        @Param() params: IdDto,
        @Body() body: updateBrandDto,
        @User() user: HUserDocument
    ) {
        return this._brandService.updateBrand(body, params.id, user)
    }

    //*********************************Get All Prands******************************** */

    @Get("all")
    getAllBrands(
        @Query() query: QueryDto
    ) {
        return this._brandService.getAllBrands(query)
    }
}
