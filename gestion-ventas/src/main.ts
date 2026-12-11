import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module.js';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ApiExceptionFilter } from './common/filters/api-exception.filter.js';
import { TimingInterceptor } from './common/interceptors/timing.interceptor.js';

function splitOrigins(value: string): string[] {
  const origins = value
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);
  return origins.length > 0 ? origins : ['http://localhost:5173'];
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  const port = config.get<number>('PORT', 3050);
  const localUrl = `http://localhost:${port}`;
  const publicUrl = config
    .get<string>('API_PUBLIC_URL', localUrl)
    .replace(/\/$/, '');
  app.enableCors({
    origin: splitOrigins(config.get<string>('CORS_ORIGIN', 'http://localhost:5173')),
    methods: ['GET', 'HEAD', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });
  app.useGlobalFilters(new ApiExceptionFilter());
  app.useGlobalInterceptors(new TimingInterceptor());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  const swaggerConfig = new DocumentBuilder()
    .setTitle('API de Gestión de Ventas')
    .setDescription(
      'API para administrar usuarios, agentes, registros diarios y gastos. El cliente web consume login, el listado y detalle de registros, y una escritura según el rol. Los orígenes permitidos se leen de CORS_ORIGIN.',
    )
    .setVersion('1.0.0')
    .addBearerAuth()
    .addServer(localUrl, 'Local');
  if (publicUrl !== localUrl) {
    swaggerConfig.addServer(publicUrl, 'Producción');
  }
  const document = SwaggerModule.createDocument(app, swaggerConfig.build());
  SwaggerModule.setup('docs', app, document, {
    swaggerOptions: { persistAuthorization: true },
  });
  await app.listen(port);
}
await bootstrap();
