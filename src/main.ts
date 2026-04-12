/// <reference types="node" />
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ✅ Enable CORS
  app.enableCors();

  const port = process.env.PORT || 3001;

  await app.listen(port, '0.0.0.0'); // 🔥 IMPORTANT

  console.log(`🚀 Server running on http://localhost:${port}`);
}
bootstrap();