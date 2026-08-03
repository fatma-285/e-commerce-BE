import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
const port =process.env.PORT ?? 3000;
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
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
