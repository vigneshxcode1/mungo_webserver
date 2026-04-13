import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';

// 🔹 Core modules
import { PrismaModule } from './prisma/prisma.module';

// 🔹 Feature modules
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
import { UploadModule } from './upload/upload.module'; // ✅ IMPORTANT
import { KycModule } from './kyc/kyc.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    UserModule,
    UploadModule,
     KycModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}