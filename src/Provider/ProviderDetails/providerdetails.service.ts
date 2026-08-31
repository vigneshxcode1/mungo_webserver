// providerdetails.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateProviderDto } from './dto/create-providerdetails.dto';
import { SavePayoutDto } from './dto/save-payout.dto';
import {
  S3Client,
  PutObjectCommand,
} from '@aws-sdk/client-s3';

@Injectable()
export class ProviderDetailsService {
  constructor(
    private prisma: PrismaService,
  ) { }

  private s3 = new S3Client({
    region: 'auto',
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID!,
      secretAccessKey:
        process.env.R2_SECRET_ACCESS_KEY!,
    },
  });

  private async uploadFile(
    file: Express.Multer.File,
    folder: string,
  ) {
    const key = `${folder}/${Date.now()}-${file.originalname}`;

    await this.s3.send(
      new PutObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME!,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
      }),
    );

    return `${process.env.R2_PUBLIC_URL}/${key}`;
  }

  async createProfile(
    userId: string,
    dto: CreateProviderDto,
  ) {
    return this.prisma.provider.upsert({
      where: { userId },
      update: {
        fullName: dto.fullName,
        businessType: dto.businessType,
        mobileNumber: dto.mobileNumber,
        email: dto.email,
        addressLine: dto.addressLine,
        city: dto.city,
      },
      create: {
        userId,
        fullName: dto.fullName,
        businessType: dto.businessType as any,
        mobileNumber: dto.mobileNumber as string,
        email: dto.email,
        addressLine: dto.addressLine as string,
        city: dto.city as string,
      },
    });
  }


  async getProfile(userId: string) {
    return this.prisma.provider.findUnique({
      where: { userId },
    });
  }

  async getOnboardingStatus(userId: string) {
    const provider = await this.prisma.provider.findUnique({
      where: { userId },
    });
    if (!provider) {
      return {
        success: true,
        completed: false,
        step: 'profile',
      };
    }

    if (!provider.fullName || !provider.city || !provider.addressLine) {
      return {
        success: true,
        completed: false,
        step: 'profile',
      };
    }

    if (!provider.services || provider.services.length === 0) {
      return {
        success: true,
        completed: false,
        step: 'services',
      };
    }

    if (!provider.aadhaarFrontUrl && !provider.panCardUrl) {
      return {
        success: true,
        completed: false,
        step: 'documents',
      };
    }

    if (!provider.accountNumber) {
      return {
        success: true,
        completed: false,
        step: 'payout',
      };
    }

    return {
      success: true,
      completed: true,
      step: 'completed',
    };
  }


  async saveServices(
    userId: string,
    services: string[],
  ) {
    return this.prisma.provider.update({
      where: { userId },
      data: {
        services,
      },
    });
  }

  async uploadDocuments(
    userId: string,
    files: {
      aadhaarFront?: Express.Multer.File[];
      aadhaarBack?: Express.Multer.File[];
      panCard?: Express.Multer.File[];
      license?: Express.Multer.File[];
    },
  ) {
    const updateData: any = {};

    if (files.aadhaarFront?.[0]) {
      updateData.aadhaarFrontUrl = await this.uploadFile(
        files.aadhaarFront[0],
        'aadhaar-front',
      );
    }

    if (files.aadhaarBack?.[0]) {
      updateData.aadhaarBackUrl = await this.uploadFile(
        files.aadhaarBack[0],
        'aadhaar-back',
      );
    }

    if (files.panCard?.[0]) {
      updateData.panCardUrl = await this.uploadFile(
        files.panCard[0],
        'pan-card',
      );
    }

    if (files.license?.[0]) {
      updateData.licenseUrl = await this.uploadFile(
        files.license[0],
        'license',
      );
    }

    return this.prisma.provider.update({
      where: { userId },
      data: updateData,
    });
  }


  async savePayoutDetails(
    userId: string,
    dto: SavePayoutDto,
  ) {
    return this.prisma.provider.update({
      where: {
        userId,
      },
      data: {
        accountHolderName:
          dto.accountHolderName,
        bankName: dto.bankName,
        accountNumber:
          dto.accountNumber,
        ifscCode: dto.ifscCode,
      },
    });
  }

  // NOTE: `provider.boardingServices` AND `provider.walkingServices` are
  // now ARRAYS (a provider can own multiple listings of each), not single
  // records like they used to be. So instead of checking one object's
  // status/completedPercent, we loop over every listing the provider has
  // and count each one individually — same pattern for all three.
  async getDashboard(userId: string) {
    const provider = await this.prisma.provider.findUnique({
      where: { userId },
      include: {
        boardingServices: true,
        groomingServices: true,
        walkingServices: true,
        sittingServices: true,
      },
    });

    if (!provider) {
      throw new NotFoundException('Provider not found');
    }

    let activeServices = 0;
    let draftServices = 0;

    const services = provider.services || [];
    for (const serviceName of services) {
      if (serviceName === 'Boarding') {
        const boardingListings = provider.boardingServices ?? [];

        if (boardingListings.length > 0) {
          for (const boarding of boardingListings) {
            if (boarding.status === 'ACTIVE' && !boarding.isDraft) {
              activeServices++;
            } else {
              draftServices++;
            }
          }
        } else {
          // Provider has "Boarding" in their services list but hasn't
          // created any boarding listing yet.
          draftServices++;
        }
      } else if (serviceName === 'Grooming') {
        const groomingListings = provider.groomingServices ?? [];

        if (groomingListings.length > 0) {
          for (const grooming of groomingListings) {
            if (grooming.completedPercent === 100) {
              activeServices++;
            } else {
              draftServices++;
            }
          }
        } else {
          draftServices++;
        }
      } else if (serviceName === 'Walking') {
        // FIX: walkingServices is now WalkingService[], not a single
        // optional record, so it needs the same loop-and-count pattern
        // as Boarding/Grooming above instead of direct property access.
        const walkingListings = provider.walkingServices ?? [];

        if (walkingListings.length > 0) {
          for (const walking of walkingListings) {
            if (walking.completedPercent >= 71) {
              activeServices++;
            } else {
              draftServices++;
            }
          }
        } else {
          // Provider has "Walking" in their services list but hasn't
          // created any walking listing yet.
          draftServices++;
        }
      } else if (serviceName === 'Sitting') {
        draftServices++;
      }
    }

    const dashboardInfo = {
      activeServices,
      draftServices,
      upcomingBookings: 0,
      totalEarnings: 0,
      averageRating: 4.9,
      reviewCount: 128,
      todayBookings: [],
      // Lists of every listing this provider owns (drafts + active),
      // not a single record — mirrors boardingServices/walkingServices
      // now both being arrays in the schema.
      boarding: provider.boardingServices,
      walking: provider.walkingServices,
      grooming: provider.groomingServices,
      sitting: provider.sittingServices,
    };

    return {
      success: true,
      ...dashboardInfo,
      data: dashboardInfo,
    };
  }

  async getAllProviders() {
    const providers = await this.prisma.provider.findMany({
      select: {
        id: true,
        fullName: true,
        city: true,
        businessType: true,
        mobileNumber: true,
        email: true,
        services: true,
      },
    });

    return providers.map((p, idx) => ({
      ...p,
      rating: 4.5 + (idx % 6) * 0.1,
      reviews: 10 + (idx * 3),
    }));
  }

  async getProviderById(id: string) {
    const provider = await this.prisma.provider.findUnique({
      where: { id },
      include: {
        boardingServices: { where: { status: 'ACTIVE', isDraft: false } },
        sittingServices: { where: { currentStep: 8 } },
        walkingServices: { where: { completedPercent: { gte: 71 } } },
        groomingServices: { where: { currentStep: 8 } },
      },
    });

    if (!provider) {
      throw new NotFoundException('Provider not found');
    }

    return {
      ...provider,
      rating: 4.8,
      reviews: 12,
    };
  }
}

