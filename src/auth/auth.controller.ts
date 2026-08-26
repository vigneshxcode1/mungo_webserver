import {
  Body,
  Controller,
  Post,
} from "@nestjs/common";

import { AuthService } from "./auth.service";
import { VerifyOtpDto } from "./dto/verify-otp.dto";

@Controller("auth")
export class AuthController {
  constructor(
    private authService: AuthService,
  ) {}

@Post("send-otp")
sendOtp(@Body() body: any) {
  return this.authService.sendOtp(body.mobile);
}

  @Post("verify-otp")
  async verifyOtp(
    @Body() dto: VerifyOtpDto,
  ) {
    return this.authService.verifyOtp(
      dto.mobile,
      dto.otp,
    );
  }
}