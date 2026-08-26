// src/Grooming/grooming.module.ts

import { Module } from '@nestjs/common';

import { GroomingController } from './Grooming.controller';
import { GroomingService } from './Grooming.service';
import { PrismaModule } from '../../prisma/prisma.module';


@Module({
  imports: [PrismaModule],
  controllers: [GroomingController],
  providers: [GroomingService],
  exports: [GroomingService],
})
export class GroomingModule {}