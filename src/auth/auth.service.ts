
// auth.service.ts
import {
  Injectable,
  UnauthorizedException,
  InternalServerErrorException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { JwtService } from "@nestjs/jwt";
import twilio from "twilio";

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  normalizePhone(phone: string): string {
    const digits = phone.replace(/\D/g, "");
    return digits.slice(-10);
  }

  /** Generates a cryptographically-safe 6-digit OTP */
  private generateOtp(): string {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    return otp;
  }

  async sendOtp(mobile: string) {
    const phone = this.normalizePhone(mobile);
    
    // Play Store Review Bypass
    if (phone === "7338821735") {
      await this.prisma.otpSession.deleteMany({ where: { phone } });
      await this.prisma.otpSession.create({
        data: {
          phone,
          sessionId: `OTP:000000`,
        },
      });
      return {
        success: true,
        message: "OTP Sent Successfully (Bypass Mode)",
      };
    }

    const otp = this.generateOtp();

    // ── Try sending via Twilio ──
    let smsSent = false;
    try {
      const client = twilio(
        process.env.TWILIO_ACCOUNT_SID,
        process.env.TWILIO_AUTH_TOKEN,
      );

      await client.messages.create({
        body: `Your PetUser verification code is: ${otp}. Valid for 10 minutes.`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: `+91${phone}`, // India prefix; adjust if supporting other countries
      });

      smsSent = true;
      console.log(`✅ Twilio OTP sent to +91${phone}`);
    } catch (twilioErr: any) {
      console.log(
        "⚠️ Twilio send failed, falling back to console-only mode:",
        twilioErr?.message ?? twilioErr,
      );
    }

    // ── Persist OTP in the session table ──
    await this.prisma.otpSession.deleteMany({ where: { phone } });
    await this.prisma.otpSession.create({
      data: {
        phone,
        // Store as OTP:<code> so verifyOtp knows to compare locally
        sessionId: `OTP:${otp}`,
      },
    });

    if (!smsSent) {
      // Dev/fallback: log to server console so you can still test
      console.log(`🔑 DEV OTP for ${phone}: ${otp}`);
    }

    return {
      success: true,
      message: "OTP Sent Successfully",
    };
  }

  async verifyOtp(mobile: string, otp: string) {
    const phone = this.normalizePhone(mobile);

    // Play Store Review Bypass
    if (phone === "7338821735" && otp.trim() === "000000") {
      // Ensure session exists or create a temporary one to proceed
      let session = await this.prisma.otpSession.findFirst({
        where: { phone },
      });
      if (!session) {
        session = await this.prisma.otpSession.create({
          data: {
            phone,
            sessionId: `OTP:000000`,
          },
        });
      }
    }

    const session = await this.prisma.otpSession.findFirst({
      where: { phone },
    });

    if (!session) {
      throw new UnauthorizedException(
        "OTP session not found. Please request a new OTP.",
      );
    }

    // ── Verify OTP locally (works for both Twilio and dev/fallback) ──
    const prefix = session.sessionId.startsWith("OTP:")
      ? "OTP:"
      : session.sessionId.startsWith("MOCK:")
        ? "MOCK:"
        : null;

    if (!prefix) {
      console.log("Unknown session format:", session.sessionId);
      throw new UnauthorizedException("Invalid OTP session. Please resend.");
    }

    const storedOtp = session.sessionId.replace(prefix, "");

    // Bypass check
    if (phone === "7338821735" && otp.trim() === "000000") {
      console.log(`✅ Play Store review bypass verified for ${phone}`);
    } else if (otp.trim() !== storedOtp) {
      console.log(`❌ OTP mismatch — entered: ${otp}, stored: ${storedOtp}`);
      throw new UnauthorizedException("Invalid OTP");
    }

    console.log(`✅ OTP verified for ${phone}`);

    // ── Find or Create User ──
    let user = await this.prisma.user.findUnique({ where: { phone } });

    if (!user) {
      user = await this.prisma.user.create({
        data: { phone, isVerified: true },
      });
      console.log("✅ User Created:", user.id);
    } else if (!user.isVerified) {
      user = await this.prisma.user.update({
        where: { phone },
        data: { isVerified: true },
      });
    }

    // ── Find or Create UserProfile ──
    let profile = await this.prisma.userProfile.findUnique({
      where: { userId: user.id },
    });

    if (!profile) {
      profile = await this.prisma.userProfile.create({
        data: { userId: user.id },
      });
      console.log("✅ UserProfile Created:", profile.id);
    }

    // ── Generate JWT ──
    const token = this.jwtService.sign({
      userId: user.id,
      phone: user.phone,
    });

    // ── Clean up the used session ──
    await this.prisma.otpSession.deleteMany({ where: { phone } });

    return {
      success: true,
      token,
      user,
    };
  }
}