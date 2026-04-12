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

  // ✅ normalize phone (IMPORTANT)
  const cleanPhone = phone.replace(/\D/g, '').slice(-10);

  // 🔒 Rate limit
  const key = `otp_limit:${cleanPhone}`;
  const count = await redis.incr(key);

  if (count === 1) {
    await redis.expire(key, 600);
  }

  if (count > 3) {
    throw new Error("Too many OTP requests");
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  // ✅ SAVE OTP (THIS WAS MISSING ❌)
  await redis.set(`otp:${cleanPhone}`, otp, 'EX', 300);

  console.log("OTP:", otp);
  console.log("PHONE:", cleanPhone);

  await this.client.messages.create({
    body: `Your OTP is ${otp}`,
    from: process.env.TWILIO_PHONE,
    to: `+91${cleanPhone}`,
  });

  return { message: "OTP sent" };
}

  // 🔹 Verify OTP
async verifyOtp(phone: string, otp: string) {
  const redis = this.redisService.getClient();

  // ✅ normalize phone
  const cleanPhone = phone.replace(/\D/g, '').slice(-10);

  // ✅ get OTP
  const storedOtp = await redis.get(`otp:${cleanPhone}`);

  // 🔍 debug (optional)
  console.log("VERIFY PHONE:", cleanPhone);
  console.log("STORED OTP:", storedOtp);
  console.log("ENTERED OTP:", otp);

  // ❌ validation
  if (!storedOtp) {
    throw new Error("OTP expired or not found");
  }

  if (storedOtp !== otp.trim()) {
    throw new Error("Invalid OTP");
  }

  // 🧹 delete OTP
  await redis.del(`otp:${cleanPhone}`);

  // ✅ check/create user
  let user = await this.prisma.user.findUnique({
    where: { phone: cleanPhone },
  });

  if (!user) {
    user = await this.prisma.user.create({
      data: {
        phone: cleanPhone,
        isVerified: true,
      },
    });
  } else if (!user.isVerified) {
    await this.prisma.user.update({
      where: { phone: cleanPhone },
      data: { isVerified: true },
    });
  }

  return {
    message: "Verified",
    userId: user.id, // ✅ FIXED (important)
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