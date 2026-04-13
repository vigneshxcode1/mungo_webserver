/// <reference types="node" />
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ✅ Enable CORS (important for Flutter / frontend)
  app.enableCors({
    origin: '*', // 🔥 change to your domain in production
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    credentials: true,
  });

  // ✅ Global Validation (DTO validation)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // remove unwanted fields
      forbidNonWhitelisted: true, // throw error if extra fields
      transform: true, // auto convert types
    }),
  );

  // ✅ Prefix all routes (optional but recommended)
  app.setGlobalPrefix('api');

  // ✅ Port setup
  const port = process.env.PORT || 3001;

  await app.listen(port, '0.0.0.0');

  console.log(`🚀 Server running on http://localhost:${port}/api`);
}

bootstrap();