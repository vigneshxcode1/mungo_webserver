// src/app.module.ts

import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';

// Core
import { PrismaModule } from './prisma/prisma.module';

// Feature modules
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
import { UploadModule } from './upload/upload.module';
import { KycModule } from './kyc/kyc.module';
import { ProviderDetailsModule } from './Provider/ProviderDetails/providerdetails.module';

import { MulterModule } from '@nestjs/platform-express';
import { BoardingModule } from './boarding/boarding.module';
import { WalkingModule } from './Provider/wolking/wolking.module';
import { SittingModule } from './Provider/Sitting/sitting.module';
import { GroomingModule } from './Provider/Grooming/Grooming.module';
import { UserProfileModule } from './PetUser/UserProfile/userProfile.module';
import { BookingsModule } from './bookings/bookings.module';
import { PaymentModule } from './payment/payment.module';
import { ChatModule } from './chat/chat.module';
import { NotificationModule } from './notification/notification.module';
import { SupportTicketModule } from './support-ticket/support-ticket.module';
import { AiChatModule } from './ai-chat/ai-chat.module'; // ✅ NEW

@Module({
  imports: [
    PrismaModule,
    NotificationModule,
    ChatModule,
    AiChatModule, // ✅ NEW
    AuthModule,
    UserModule,
    UploadModule,
    KycModule,
    ProviderDetailsModule,

    BoardingModule,
    GroomingModule,
    WalkingModule,
    BookingsModule,
    SittingModule,
    PaymentModule,
    UserProfileModule,
    SupportTicketModule,

    MulterModule.register({
      limits: {
        fileSize: 10 * 1024 * 1024,
      },
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
