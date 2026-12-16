import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule, ObserveInstrument } from './app.module.js';
import { UPLOADS_URL_PREFIX, uploadsDir } from './posts/uploads.js';
import { configureApp, setupSwagger } from './app.setup.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    instrument: ObserveInstrument,
  });
  configureApp(app);
  app.useStaticAssets(uploadsDir(), { prefix: UPLOADS_URL_PREFIX });
  if (process.env.NODE_ENV !== 'production') setupSwagger(app);
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
