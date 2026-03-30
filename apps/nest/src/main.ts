import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { join } from 'path'

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { bodyParser: true });
  app.enableCors();
  app.enableShutdownHooks();
  app.setGlobalPrefix('api');

  const port = process.env.PORT || 4000;
  await app.listen(port);
}

bootstrap().catch(err => {
  console.error("Failed to bootstrap the application", err);
  process.exit(1);
});
