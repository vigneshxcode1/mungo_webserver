import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import Twilio from 'twilio';
import { RedisService } from '../redis/redis.service';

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
  await redis.set(`otp:${phone}`, otp, 'EX', 300);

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
async createProfile(data: any) {
  try {
    return await this.prisma.provider.upsert({
      where: { userId: data.userId },

      update: {
        fullName: data.fullName,
        businessType: data.businessType,
        email: data.email,
        address: data.address,
        city: data.city,
      },

      create: {
        userId: data.userId,
        fullName: data.fullName,
        businessType: data.businessType,
        email: data.email,
        address: data.address,
        city: data.city,
      },
    });
  } catch (error) {
    console.error("CREATE PROFILE ERROR:", error);
    throw new Error("Failed to create profile");
  }
}


async addServices(userId: string, services: string[]) {
  if (!userId) {
    throw new Error("UserId required");
  }

  if (!services || services.length === 0) {
    throw new Error("No services provided");
  }

  // 🔹 Find provider
  const provider = await this.prisma.provider.findUnique({
    where: { userId },
  });

  if (!provider) {
    throw new Error("Provider not found");
  }

  // 🔹 Insert services
  await this.prisma.service.createMany({
    data: services.map((name) => ({
      providerId: provider.id,
      name,
    })),
  });

  return { message: "Services added successfully" };
}
}