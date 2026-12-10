import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter({ logger: false }));
  const config = app.get(ConfigService);
  const port = config.get<number>('API_PORT', 4000);
  const prefix = config.get<string>('API_GLOBAL_PREFIX', 'api');
  const docsEnabled = config.get<boolean>('API_DOCS_ENABLED', true);

  app.setGlobalPrefix(prefix);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: false }));
  app.enableShutdownHooks();

  if (docsEnabled) {
    const doc = SwaggerModule.createDocument(app, new DocumentBuilder()
      .setTitle('HealthGrid BD API')
      .setDescription('Bangladesh Unified Healthcare Operating System')
      .setVersion('0.1.0')
      .addBearerAuth()
      .build());
    SwaggerModule.setup(`${prefix}/docs`, app, doc);
  }

  await app.listen(port, '0.0.0.0');
  new Logger('Bootstrap').log(`HealthGrid BD API listening on http://0.0.0.0:${port}/${prefix}`);
}

bootstrap().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Bootstrap failed', err);
  process.exit(1);
});
