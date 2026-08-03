import { PipeTransform, Injectable, ArgumentMetadata, HttpException } from '@nestjs/common';
import { ZodType } from 'zod';

@Injectable()
export class ZodValidationPipe  implements PipeTransform {
    constructor(private schema: ZodType) {}
    transform(value: any, metadata: ArgumentMetadata) {
        const {success,error}=this.schema.safeParse(value);
        if(!success){
            throw new HttpException({
                message:"validation error",
                error:error.issues.map((issue)=>{
                    return{
                        path:issue.path,
                        message:issue.message
                    }
                })
            },400);
        }
       
        return value;
    }
}
