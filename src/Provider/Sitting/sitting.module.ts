import { Module } from '@nestjs/common';
import { SittingController } from './sitting.controller';
import { SittingService } from './sitting.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
    imports: [PrismaModule],
    controllers: [SittingController],
    providers: [SittingService],
})
export class SittingModule { }