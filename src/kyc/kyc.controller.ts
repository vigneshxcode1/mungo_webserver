import { Controller, Post, Body } from '@nestjs/common';
import { KycService } from './kyc.service';

@Controller('kyc')
export class KycController {
  constructor(private readonly kycService: KycService) {}

  @Post('submit')
  async submitKyc(@Body() body: any) {
    return this.kycService.submitKyc(body);
  }
}