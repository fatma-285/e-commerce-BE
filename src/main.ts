import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { ResponseInterceptor } from './common/interceptors/response.interseptor';
import { ErrorsInterceptor } from './common/interceptors/error.interseptor';
const port =process.env.PORT ?? 3000;
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalInterceptors(new ResponseInterceptor());
  // app.useGlobalInterceptors(new ErrorsInterceptor());
  app.useGlobalPipes(
       new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            // stopAtFirstError: true,
            // disableErrorMessages: true,
            // dismissDefaultMessages: true,
            // errorHttpStatusCode: 400,
            // skipMissingProperties: true,
            //skipNullProperties: true,
        })
  )
  await app.listen(port,()=>{
    console.log(`server is running on port ${port}`);
  });
}
bootstrap();
