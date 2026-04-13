import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class KycService {
  constructor(private prisma: PrismaService) {}

  async submitKyc(body: any) {
    return this.prisma.kyc.create({
      data: {
        userId: body.userId,
        panNumber: body.panNumber,
        aadhaarUrl: body.aadhaarUrl,
      },
    });
  }
}