import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import Twilio from 'twilio';
import { RedisService } from '../redis/redis.service';
import { CreateProfileDto } from '../personal_detail/create-profile.dto';
import { CreateServicesDto } from '../service/create-services.dto';

@Injectable()
export class AuthService {
  private client: Twilio.Twilio;

 constructor(
  private prisma: PrismaService,
  private redisService: RedisService
) {
  this.client = Twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
  );
}

async sendOtp(phone: string) {
  const redis = this.redisService.getClient();

  // 🔒 Rate limit
  const key = `otp_limit:${phone}`;
  const count = await redis.incr(key);

  if (count === 1) {
    await redis.expire(key, 600); // 10 min
  }

  if (count > 3) {
    throw new Error("Too many OTP requests");
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  // ✅ Store OTP in Redis (5 min)
  const storedOtp = await redis.get(`otp:${phone}`);

  console.log("OTP:", otp); // debug

  // 🔥 Send SMS
  await this.client.messages.create({
    body: `Your OTP is ${otp}`,
    from: process.env.TWILIO_PHONE,
    to: `+91${phone}`,
  });

  return { message: "OTP sent" };
}

  // 🔹 Verify OTP
 async verifyOtp(phone: string, otp: string) {
  const redis = this.redisService.getClient();

  const storedOtp = await redis.get(`otp:${phone}`);

  if (!storedOtp || storedOtp !== otp) {
    throw new Error('Invalid OTP');
  }

  // delete OTP after success
  await redis.del(`otp:${phone}`);

  // ✅ Store user in Neon
  let user = await this.prisma.user.findUnique({
    where: { phone },
  });

  if (!user) {
    user = await this.prisma.user.create({
      data: {
        phone,
        isVerified: true,
      },
    });
  } else {
    await this.prisma.user.update({
      where: { phone },
      data: { isVerified: true },
    });
  }

  return {
    message: "Verified",
    userId: user.id,
  };
}




  // 🔹 Create Profile
 async createProfile(data: CreateProfileDto) {
  // 🔍 Check user exists
  const user = await this.prisma.user.findUnique({
    where: { id: data.userId },
  });

  if (!user) {
    throw new Error("User not found");
  }

  if (!user.isVerified) {
    throw new Error("User not verified");
  }

  // 🔁 Check already has profile
  const existing = await this.prisma.provider.findUnique({
    where: { userId: data.userId },
  });

  if (existing) {
    throw new Error("Profile already exists");
  }

  // ✅ Create profile
  const provider = await this.prisma.provider.create({
    data: {
      userId: data.userId,
      fullName: data.fullName,
      businessType: data.businessType,
      email: data.email,
      address: data.address,
      city: data.city,
    },
  });

  return {
    message: "Profile created successfully",
    provider,
  };
}

async addServices(data: CreateServicesDto) {
  // 🔍 Get provider
  const provider = await this.prisma.provider.findUnique({
    where: { userId: data.userId },
  });

  if (!provider) {
    throw new Error("Provider not found");
  }

  // 🧹 Delete old services (optional)
  await this.prisma.service.deleteMany({
    where: { providerId: provider.id },
  });

  // ✅ Insert new services
  const serviceData = data.services.map((s) => ({
    providerId: provider.id,
    name: s,
  }));

  await this.prisma.service.createMany({
    data: serviceData,
  });

  return {
    message: "Services added successfully",
  };
}

}