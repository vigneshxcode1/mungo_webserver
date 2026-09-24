import { Controller, Post, Body } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Controller('kyc')
export class KycController {
  constructor(private prisma: PrismaService) {}

  @Post('submit')
  async submitKyc(@Body() body: any) {
    return this.prisma.kyc.upsert({
      where: {
        userId: body.userId,
      },
      update: {},
      create: {
        userId: body.userId,
      },
    });
  }
}
