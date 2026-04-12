import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateProfileDto } from '../personal_detail/create-profile.dto';
import { CreateServicesDto } from '../service/create-services.dto';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}


  @Post('send-otp')
  sendOtp(@Body('phone') phone: string) {
    return this.authService.sendOtp(phone);
  }

  @Post('verify-otp')
  verifyOtp(@Body() body: any) {
    return this.authService.verifyOtp(body.phone, body.otp);
  }

 
  @Post('create-profile')
  createProfile(@Body() dto: CreateProfileDto) {
    return this.authService.createProfile(dto);
  }


  @Post('add-services')
addServices(@Body() dto: CreateServicesDto) {
  return this.authService.addServices(dto);
}
}