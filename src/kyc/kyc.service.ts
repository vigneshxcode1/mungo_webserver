import { Injectable } from '@nestjs/common';

@Injectable()
export class KycService {
  async submitKyc(data: any) {
    // 👉 Save to Neon DB
    return {
      message: "KYC submitted successfully",
      data,
    };
  }
}