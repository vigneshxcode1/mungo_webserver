import { Module } from '@nestjs/common';
import { WalkingController } from './wolking.controller';
import { WalkingService } from './wolking.service';
import { PrismaService } from '../../prisma/prisma.service';
@Module({
  controllers: [WalkingController],
  providers: [WalkingService, PrismaService],
})
export class WalkingModule {}
