import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';

// Existing modules
import { UserModule } from './user/user.module';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';

// 🔥 New modules (IMPORTANT)
import { KycModule } from './kyc/kyc.module';
import { UploadModule } from './upload/upload.module';

@Module({
  imports: [
    PrismaModule, // 🔹 keep first (DB connection)
    AuthModule,
    UserModule,

    // ✅ Add these
    KycModule,
    UploadModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}