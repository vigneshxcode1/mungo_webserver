import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { GroomingStep1Dto } from './dto/grooming-step1.dto';
import { GroomingStep2Dto } from './dto/grooming-step2.dto';
import { GroomingStep3Dto } from './dto/grooming-step3.dto';
import { GroomingStep4Dto } from './dto/grooming-step4.dto';
import { GroomingStep5Dto } from './dto/grooming-step5.dto';
import { GroomingStep6Dto } from './dto/grooming-step6.dto';
import { GroomingStep7Dto } from './dto/grooming-step7.dto';
import { GroomingStep8Dto } from './dto/grooming-step8.dto';

@Injectable()
export class GroomingService {
  constructor(private prisma: PrismaService) {}

  // ── PRIVATE HELPERS ───────────────────────────────────────────────────────

  /**
   * Resolves the Provider record for the given JWT userId.
   * Throws NotFoundException if the provider profile doesn't exist yet.
   */
  private async resolveProvider(userId: string) {
    const provider = await this.prisma.provider.findUnique({
      where: { userId },
    });
    if (!provider) {
      throw new NotFoundException(
        'Provider profile not found. Please complete your provider registration first.',
      );
    }
    return provider;
  }

  /**
   * Fetches a GroomingService by its ID and verifies it belongs to the
   * given provider. Throws NotFoundException or ForbiddenException accordingly.
   */
  private async resolveOwnedGrooming(providerId: string, groomingId: string) {
    const grooming = await this.prisma.groomingService.findUnique({
      where: { id: groomingId },
    });

    if (!grooming) {
      throw new NotFoundException(
        `Grooming service with id "${groomingId}" not found.`,
      );
    }

    if (grooming.providerId !== providerId) {
      throw new ForbiddenException(
        'You do not have permission to modify this grooming service.',
      );
    }

    return grooming;
  }

  // ── PUBLIC: LIST ALL GROOMING PROVIDERS ──────────────────────────────────

  async getProviders(params: { search?: string; filter?: string }) {
    const { search, filter } = params;
    const where: any = {};

    if (search && search.trim()) {
      where.OR = [
        {
          serviceHeadline: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          serviceTitle: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          provider: {
            user: {
              name: {
                contains: search,
                mode: 'insensitive',
              },
            },
          },
        },
      ];
    }

    if (filter && filter !== 'All Services') {
      const filterConditions = [
        {
          packageName: {
            contains: filter,
            mode: 'insensitive',
          },
        },
        {
          includedServices: {
            has: filter,
          },
        },
        {
          skills: {
            has: filter,
          },
        },
      ];

      where.OR = where.OR
        ? [...where.OR, ...filterConditions]
        : filterConditions;
    }

    const groomingServices = await this.prisma.groomingService.findMany({
      where,
      include: {
        provider: {
          include: {
            user: {
              select: {
                id: true,
                phone: true,
              },
            },
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    return {
      success: true,
      count: groomingServices.length,
      data: groomingServices,
    };
  }

  // ── GET: ALL GROOMING SERVICES FOR THE LOGGED-IN PROVIDER ────────────────

  async getMyGroomingServices(userId: string) {
    const provider = await this.resolveProvider(userId);

    const services = await this.prisma.groomingService.findMany({
      where: { providerId: provider.id },
      orderBy: { createdAt: 'desc' },
    });

    return {
      success: true,
      count: services.length,
      data: services,
    };
  }

  // ── GET: SINGLE GROOMING SERVICE DETAIL ──────────────────────────────────

  async getGroomingDetail(userId: string, groomingId: string) {
    const provider = await this.resolveProvider(userId);
    const grooming = await this.resolveOwnedGrooming(provider.id, groomingId);

    return {
      success: true,
      data: grooming,
    };
  }

  // ── STEP 1: CREATE A BRAND-NEW GROOMING SERVICE RECORD ───────────────────
  //
  // Every call to step1 creates a FRESH record — never overwrites an existing
  // one. The response includes the new `groomingId` which the Flutter client
  // must store and send back with every subsequent step (2–8).

  async saveStep1(userId: string, dto: GroomingStep1Dto) {
    const provider = await this.resolveProvider(userId);

    const grooming = await this.prisma.groomingService.create({
      data: {
        providerId: provider.id,
        serviceHeadline: dto.serviceHeadline,
        serviceTitle: dto.serviceTitle,
        description: dto.description,
        yearsOfExperience: dto.yearsOfExperience,
        currentStep: 1,
        completedPercent: 14,
      },
    });

    return {
      success: true,
      // Flutter MUST save this and include it in every step 2–8 request body
      groomingId: grooming.id,
      data: grooming,
    };
  }

  // ── UPDATE STEP 1 (For editing an existing grooming service) ─────────────
  async updateStep1(userId: string, groomingId: string, dto: GroomingStep1Dto) {
    const provider = await this.resolveProvider(userId);
    await this.resolveOwnedGrooming(provider.id, groomingId);

    const grooming = await this.prisma.groomingService.update({
      where: { id: groomingId },
      data: {
        serviceHeadline: dto.serviceHeadline,
        serviceTitle: dto.serviceTitle,
        description: dto.description,
        yearsOfExperience: dto.yearsOfExperience,
      },
    });

    return {
      success: true,
      groomingId: grooming.id,
      data: grooming,
    };
  }

  // ── STEP 2: SKILLS, PET TYPES, SIZES ─────────────────────────────────────

  async saveStep2(
    userId: string,
    groomingId: string,
    dto: GroomingStep2Dto,
  ) {
    const provider = await this.resolveProvider(userId);
    await this.resolveOwnedGrooming(provider.id, groomingId);

    const grooming = await this.prisma.groomingService.update({
      where: { id: groomingId },
      data: {
        skills: dto.skills,
        petType: dto.petType,
        acceptedSizes: dto.acceptedSizes,
        aggressivePets: dto.aggressivePets,
        vaccinationRequired: dto.vaccinationRequired,
        currentStep: 2,
        completedPercent: 28,
      },
    });

    return { success: true, data: grooming };
  }

  // ── STEP 3: PACKAGE & PRICING ─────────────────────────────────────────────

  async saveStep3(
    userId: string,
    groomingId: string,
    dto: GroomingStep3Dto,
  ) {
    const provider = await this.resolveProvider(userId);
    await this.resolveOwnedGrooming(provider.id, groomingId);

    const grooming = await this.prisma.groomingService.update({
      where: { id: groomingId },
      data: {
        packageName: dto.packageName,
        includedServices: dto.includedServices,
        durationMinutes: dto.durationMinutes,
        basePrice: dto.basePrice,
        startingFrom: dto.startingFrom,
        currentStep: 3,
        completedPercent: 43,
      },
    });

    return { success: true, data: grooming };
  }

  // ── STEP 4: SERVICE ADDRESS ───────────────────────────────────────────────

  async saveStep4(
    userId: string,
    groomingId: string,
    dto: GroomingStep4Dto,
  ) {
    const provider = await this.resolveProvider(userId);
    await this.resolveOwnedGrooming(provider.id, groomingId);

    const grooming = await this.prisma.groomingService.update({
      where: { id: groomingId },
      data: {
        serviceAddress: dto.serviceAddress,
        currentStep: 4,
        completedPercent: 57,
      },
    });

    return { success: true, data: grooming };
  }

  // ── STEP 5: WORKING DAYS ──────────────────────────────────────────────────

  async saveStep5(
    userId: string,
    groomingId: string,
    dto: GroomingStep5Dto,
  ) {
    const provider = await this.resolveProvider(userId);
    await this.resolveOwnedGrooming(provider.id, groomingId);

    const grooming = await this.prisma.groomingService.update({
      where: { id: groomingId },
      data: {
        workingDay: dto.workingDay,
        morningEnabled: dto.morningEnabled,
        afternoonEnabled: dto.afternoonEnabled,
        eveningEnabled: dto.eveningEnabled,
        currentStep: 5,
        completedPercent: 71,
      },
    });

    return { success: true, data: grooming };
  }

  // ── STEP 6: TIME SLOTS & AVAILABILITY ────────────────────────────────────

  async saveStep6(
    userId: string,
    groomingId: string,
    dto: GroomingStep6Dto,
  ) {
    const provider = await this.resolveProvider(userId);
    await this.resolveOwnedGrooming(provider.id, groomingId);

    const grooming = await this.prisma.groomingService.update({
      where: { id: groomingId },
      data: {
        openTime: dto.openTime,
        closeTime: dto.closeTime,
        slotDuration: dto.slotDuration,
        maxBookings: dto.maxBookings,
        bufferTime: dto.bufferTime,
        breakEnabled: dto.breakEnabled,
        breakStartTime: dto.breakStartTime,
        breakEndTime: dto.breakEndTime,
        currentStep: 6,
        completedPercent: 86,
      },
    });

    return { success: true, data: grooming };
  }

  // ── STEP 7: POLICIES & REQUIREMENTS ──────────────────────────────────────

  async saveStep7(
    userId: string,
    groomingId: string,
    dto: GroomingStep7Dto,
  ) {
    const provider = await this.resolveProvider(userId);
    await this.resolveOwnedGrooming(provider.id, groomingId);

    const grooming = await this.prisma.groomingService.update({
      where: { id: groomingId },
      data: {
        cancellationPolicy: dto.cancellationPolicy,
        petRequirements: dto.petRequirements,
        currentStep: 7,
        completedPercent: 100,
      },
    });

    return {
      success: true,
      message: 'Almost done! Upload your gallery images to complete setup.',
      data: grooming,
    };
  }

  // ── STEP 8: GALLERY IMAGES (FINAL STEP) ──────────────────────────────────

  async saveStep8(
    userId: string,
    groomingId: string,
    dto: GroomingStep8Dto,
  ) {
    const provider = await this.resolveProvider(userId);
    await this.resolveOwnedGrooming(provider.id, groomingId);

    const grooming = await this.prisma.groomingService.update({
      where: { id: groomingId },
      data: {
        galleryImages: dto.galleryImages,
        currentStep: 8,
        completedPercent: 100,
      },
    });

    return {
      success: true,
      message: 'Grooming service setup completed successfully!',
      data: grooming,
    };
  }

  // ── DELETE: REMOVE A GROOMING SERVICE ────────────────────────────────────

  async deleteGroomingService(userId: string, groomingId: string) {
    const provider = await this.resolveProvider(userId);
    await this.resolveOwnedGrooming(provider.id, groomingId);

    await this.prisma.groomingService.delete({
      where: { id: groomingId },
    });

    return {
      success: true,
      message: 'Grooming service deleted successfully.',
    };
  }
}

