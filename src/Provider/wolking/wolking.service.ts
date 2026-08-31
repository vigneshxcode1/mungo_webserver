// wolking.service.ts

import { Injectable, NotFoundException } from '@nestjs/common';

import { WalkingStep1Dto } from './dto/walking-step1.dto';
import { PrismaService } from '../../prisma/prisma.service';
import { WalkingStep2Dto } from './dto/walking-step2.dto';
import { WalkingStep3Dto } from './dto/walking-step3.dto';
import { WalkingStep4Dto } from './dto/walking-step4.dto';
import { WalkingStep5Dto } from './dto/walking-step5.dto';
import { WalkingStep6Dto } from './dto/walking-step6.dto';
import { WalkingStep7Dto } from './dto/walking-step7.dto';

@Injectable()
export class WalkingService {
  constructor(private prisma: PrismaService) {}

  /**
   * Always creates a brand new WalkingService row.
   *
   * THE FIX: the old code used
   *   upsert({ where: { providerId }, update: {...}, create: {...} })
   * and `providerId` was @unique, so Prisma always found the existing
   * row for that provider and ran the `update` branch instead of
   * `create`. With `providerId` no longer unique (see schema.prisma),
   * every call to this method now produces its own independent row.
   */
  async saveStep1(providerId: string, dto: WalkingStep1Dto) {
    return this.prisma.walkingService.create({
      data: {
        providerId,
        serviceTitle: dto.serviceTitle,
        description: dto.description,
        yearsOfExperience: dto.yearsOfExperience,
        currentStep: 2,
        completedPercent: 14,
      },
    });
  }

  async updateStep1(providerId: string, walkingId: string, dto: WalkingStep1Dto) {
    await this.getOwnedWalking(providerId, walkingId);
    return this.prisma.walkingService.update({
      where: { id: walkingId },
      data: {
        serviceTitle: dto.serviceTitle,
        description: dto.description,
        yearsOfExperience: dto.yearsOfExperience,
      },
    });
  }

  /** All walking services for a provider, most recently created first. */
  async getWalkingList(providerId: string) {
    return this.prisma.walkingService.findMany({
      where: { providerId },
      orderBy: { createdAt: 'desc' },
    });
  }

  /** A single walking service, scoped to its owning provider. */
  async getWalkingById(providerId: string, walkingId: string) {
    return this.getOwnedWalking(providerId, walkingId);
  }

  async saveStep2(
    providerId: string,
    walkingId: string,
    dto: WalkingStep2Dto,
  ) {
    await this.getOwnedWalking(providerId, walkingId);

    return this.prisma.walkingService.update({
      where: { id: walkingId },
      data: {
        skills: dto.skills,
        petType: dto.petType,
        acceptedSizes: dto.acceptedSizes,
        aggressivePets: dto.aggressivePets,
        vaccinationRequired: dto.vaccinationRequired,

        currentStep: 3,
        completedPercent: 28,
      },
    });
  }

  async saveStep3(
    providerId: string,
    walkingId: string,
    dto: WalkingStep3Dto,
  ) {
    await this.getOwnedWalking(providerId, walkingId);

    return this.prisma.walkingService.update({
      where: { id: walkingId },
      data: {
        durationOptions: dto.durationOptions,

        currentStep: 4,
        completedPercent: 43,
      },
    });
  }

  async saveStep4(
    providerId: string,
    walkingId: string,
    dto: WalkingStep4Dto,
  ) {
    await this.getOwnedWalking(providerId, walkingId);

    return this.prisma.walkingService.update({
      where: { id: walkingId },
      data: {
        pricePerWalk: dto.pricePerWalk,
        additionalPetPrice: dto.additionalPetPrice,

        peakHoursEnabled: dto.peakHoursEnabled,
        peakHoursIncrease: dto.peakHoursIncrease,

        currentStep: 5,
        completedPercent: 57,
      },
    });
  }

  async saveStep5(
    providerId: string,
    walkingId: string,
    dto: WalkingStep5Dto,
  ) {
    await this.getOwnedWalking(providerId, walkingId);

    const schedule = dto?.scheduleData;

    if (!schedule) {
      throw new Error('scheduleData is required');
    }

    return this.prisma.walkingService.update({
      where: { id: walkingId },
      data: {
        scheduleData: schedule,

        mondayMorning: schedule?.monday?.morning?.enabled ?? false,
        mondayAfternoon: schedule?.monday?.afternoon?.enabled ?? false,
        mondayEvening: schedule?.monday?.evening?.enabled ?? false,

        tuesdayMorning: schedule?.tuesday?.morning?.enabled ?? false,
        tuesdayAfternoon: schedule?.tuesday?.afternoon?.enabled ?? false,
        tuesdayEvening: schedule?.tuesday?.evening?.enabled ?? false,

        wednesdayMorning: schedule?.wednesday?.morning?.enabled ?? false,
        wednesdayAfternoon: schedule?.wednesday?.afternoon?.enabled ?? false,
        wednesdayEvening: schedule?.wednesday?.evening?.enabled ?? false,

        thursdayMorning: schedule?.thursday?.morning?.enabled ?? false,
        thursdayAfternoon: schedule?.thursday?.afternoon?.enabled ?? false,
        thursdayEvening: schedule?.thursday?.evening?.enabled ?? false,

        fridayMorning: schedule?.friday?.morning?.enabled ?? false,
        fridayAfternoon: schedule?.friday?.afternoon?.enabled ?? false,
        fridayEvening: schedule?.friday?.evening?.enabled ?? false,

        saturdayMorning: schedule?.saturday?.morning?.enabled ?? false,
        saturdayAfternoon: schedule?.saturday?.afternoon?.enabled ?? false,
        saturdayEvening: schedule?.saturday?.evening?.enabled ?? false,

        sundayMorning: schedule?.sunday?.morning?.enabled ?? false,
        sundayAfternoon: schedule?.sunday?.afternoon?.enabled ?? false,
        sundayEvening: schedule?.sunday?.evening?.enabled ?? false,

        currentStep: 6,
        completedPercent: 71,
      },
    });
  }

  /**
   * Confirms `walkingId` exists AND belongs to `providerId` before any
   * read or update. Necessary now that `providerId` is no longer
   * unique — without this check, one provider could pass another
   * provider's walkingId and edit their draft.
   */
  private async getOwnedWalking(providerId: string, walkingId: string) {
    const walking = await this.prisma.walkingService.findUnique({
      where: { id: walkingId },
    });

    if (!walking || walking.providerId !== providerId) {
      throw new NotFoundException(
        'Walking service not found for this provider.',
      );
    }

    return walking;
  }

  async saveStep6(
  providerId: string,
  walkingId: string,
  dto: WalkingStep6Dto,
) {
  await this.getOwnedWalking(providerId, walkingId);

  return this.prisma.walkingService.update({
    where: {
      id: walkingId,
    },
    data: {
      cancellationPolicy: dto.cancellationPolicy,
      petRequirements: dto.petRequirements,

      currentStep: 7,
      completedPercent: 86,
    },
  });
}

async saveStep7(
  providerId: string,
  walkingId: string,
  dto: WalkingStep7Dto,
) {
  await this.getOwnedWalking(providerId, walkingId);

  return this.prisma.walkingService.update({
    where: {
      id: walkingId,
    },
    data: {
      galleryImages: dto.galleryImages,

      currentStep: 8,
      completedPercent: 100,
    },
  });
}
}