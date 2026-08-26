// src/boarding/boarding.service.ts
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BoardingStep1Dto } from './dto/step1.dto';
import { BoardingStep2Dto } from './dto/step2.dto';
import { BoardingStep3Dto } from './dto/step3.dto';
import { BoardingStep4Dto } from './dto/step4.dto';
import { BoardingStep5Dto } from './dto/step5.dto';
import { BoardingStep6Dto } from './dto/step6.dto';
import { BoardingStep7Dto } from './dto/step7.dto';

type DraftPayload = Partial<
  BoardingStep1Dto & BoardingStep2Dto & BoardingStep3Dto
>;

@Injectable()
export class BoardingService {
  constructor(private readonly prisma: PrismaService) {}

  // ─── Helper: resolve providerId from userId ────────────────────────────────
  private async getProviderId(userId: string): Promise<string> {
    const provider = await this.prisma.provider.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (!provider) {
      throw new NotFoundException(
        'Provider profile not found. Complete onboarding first.',
      );
    }
    return provider.id;
  }

  // ─── Helper: fetch a SPECIFIC boarding record and confirm it belongs to ───
  // ─── the calling provider. A provider can now own many records, so we ────
  // ─── always look up by the record's own id, never by providerId alone. ───
  private async getOwnedBoarding(boardingId: string, providerId: string) {
    const record = await this.prisma.boardingService.findUnique({
      where: { id: boardingId },
    });
    if (!record) throw new NotFoundException('Boarding record not found.');
    if (record.providerId !== providerId) {
      throw new ForbiddenException('Access denied.');
    }
    return record;
  }

  // ─── Helper: build a sparse update object from a partial draft payload ───
  // ─── (only include fields that were actually sent). ───────────────────────
  private buildDraftUpdateData(payload: DraftPayload) {
    const data: Record<string, unknown> = {};

    if (payload.headline !== undefined) data.headline = payload.headline;
    if (payload.title !== undefined) data.title = payload.title;
    if (payload.description !== undefined)
      data.description = payload.description;
    if (payload.yearsExperience !== undefined)
      data.yearsExperience = payload.yearsExperience;
    if (payload.skills !== undefined) data.skills = payload.skills;
    if (payload.petTypes !== undefined) data.petTypes = payload.petTypes;
    if (payload.acceptedSizes !== undefined)
      data.acceptedSizes = payload.acceptedSizes;
    if (payload.acceptsAggressivePets !== undefined)
      data.acceptsAggressivePets = payload.acceptsAggressivePets;
    if (payload.vaccinationsRequired !== undefined)
      data.vaccinationsRequired = payload.vaccinationsRequired;
    if (payload.walksPerDay !== undefined)
      data.walksPerDay = payload.walksPerDay;
    if (payload.pottyBreaksPerDay !== undefined)
      data.pottyBreaksPerDay = payload.pottyBreaksPerDay;
    if (payload.maxPetsPerDay !== undefined)
      data.maxPetsPerDay = payload.maxPetsPerDay;
    if (payload.supervision !== undefined)
      data.supervision = payload.supervision;
    if (payload.homeType !== undefined) data.homeType = payload.homeType;
    if (payload.outdoorArea !== undefined)
      data.outdoorArea = payload.outdoorArea;
    if (payload.safetyItems !== undefined)
      data.safetyItems = payload.safetyItems;
    if (payload.pricePerNight !== undefined)
      data.pricePerNight = payload.pricePerNight;
    if (payload.extraPetPrice !== undefined)
      data.extraPetPrice = payload.extraPetPrice;
    if (payload.longStayDiscount !== undefined)
      data.longStayDiscount = payload.longStayDiscount;
    if (payload.discountPercentage !== undefined)
      data.discountPercentage = payload.discountPercentage;
    if (payload.holidayPricing !== undefined)
      data.holidayPricing = payload.holidayPricing;
    if (payload.holidayPeakPricing !== undefined)
      data.holidayPeakPricing = payload.holidayPeakPricing;
    if (payload.peakPricingIncrease !== undefined)
      data.peakPricingIncrease = payload.peakPricingIncrease;

    return data;
  }

  // ─────────────────────────────────────────────────────────────────────────
  // STEP 1 — Service Overview
  // ALWAYS creates a brand-new DRAFT boarding record. This is the fix for
  // the original bug: this used to be an `upsert` keyed on providerId,
  // which silently overwrote the provider's one-and-only boarding row.
  // Now providerId is no longer unique, so every call here starts a new
  // listing and returns its own boardingId.
  // ─────────────────────────────────────────────────────────────────────────
  async saveStep1(userId: string, dto: BoardingStep1Dto) {
    const providerId = await this.getProviderId(userId);

    const boarding = await this.prisma.boardingService.create({
      data: {
        providerId,
        headline: dto.headline,
        title: dto.title,
        description: dto.description ?? null,
        yearsExperience: dto.yearsExperience,
        isDraft: true,
        status: 'DRAFT',
      },
    });

    return {
      success: true,
      message: 'Step 1 saved. New boarding listing created.',
      boardingId: boarding.id,
      data: boarding,
    };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // STEP 2 — Boarding Configuration (operates on ONE specific record)
  // ─────────────────────────────────────────────────────────────────────────
  async saveStep2(
    userId: string,
    boardingId: string,
    dto: BoardingStep2Dto,
  ) {
    const providerId = await this.getProviderId(userId);
    await this.getOwnedBoarding(boardingId, providerId);

    const boarding = await this.prisma.boardingService.update({
      where: { id: boardingId },
      data: {
        skills: dto.skills,
        petTypes: dto.petTypes,
        acceptedSizes: dto.acceptedSizes,
        acceptsAggressivePets: dto.acceptsAggressivePets,
        vaccinationsRequired: dto.vaccinationsRequired,
        walksPerDay: dto.walksPerDay,
        pottyBreaksPerDay: dto.pottyBreaksPerDay,
        maxPetsPerDay: dto.maxPetsPerDay,
        supervision: dto.supervision,
        homeType: dto.homeType,
        outdoorArea: dto.outdoorArea,
        safetyItems: dto.safetyItems ?? [],
      },
    });

    return {
      success: true,
      message: 'Step 2 saved.',
      boardingId: boarding.id,
      data: boarding,
    };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // STEP 3 — Pricing & Rates
  // ─────────────────────────────────────────────────────────────────────────
  async saveStep3(
    userId: string,
    boardingId: string,
    dto: BoardingStep3Dto,
  ) {
    const providerId = await this.getProviderId(userId);
    await this.getOwnedBoarding(boardingId, providerId);

    const boarding = await this.prisma.boardingService.update({
      where: { id: boardingId },
      data: {
        pricePerNight: dto.pricePerNight,
        extraPetPrice: dto.extraPetPrice,
        longStayDiscount: dto.longStayDiscount,
        discountPercentage: dto.discountPercentage,
        holidayPricing: dto.holidayPricing,
        holidayPeakPricing: dto.holidayPeakPricing,
        peakPricingIncrease: dto.peakPricingIncrease,
      },
    });

    return {
      success: true,
      message: 'Step 3 saved.',
      boardingId: boarding.id,
      data: boarding,
    };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // STEP 4
  // ─────────────────────────────────────────────────────────────────────────
  async saveStep4(userId: string, boardingId: string, dto: BoardingStep4Dto) {
    const providerId = await this.getProviderId(userId);
    await this.getOwnedBoarding(boardingId, providerId);

    const boarding = await this.prisma.boardingService.update({
      where: { id: boardingId },
      data: { ...dto },
    });

    return {
      success: true,
      message: 'Step 4 saved.',
      boardingId: boarding.id,
      data: boarding,
    };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // STEP 5 — Availability / Scheduling
  // ─────────────────────────────────────────────────────────────────────────
  async saveStep5(userId: string, boardingId: string, dto: BoardingStep5Dto) {
    const providerId = await this.getProviderId(userId);
    await this.getOwnedBoarding(boardingId, providerId);

    const boarding = await this.prisma.boardingService.update({
      where: { id: boardingId },
      data: {
        openTime: dto.openTime,
        closingTime: dto.closingTime,
        durationPerSlot: dto.durationPerSlot,
        maxBookings: dto.maxBookings,
        bufferTime: dto.bufferTime,
        breakEnabled: dto.breakEnabled,
        breakStart: dto.breakStart,
        breakEnd: dto.breakEnd,
      },
    });

    return {
      success: true,
      message: 'Step 5 saved.',
      boardingId: boarding.id,
      data: boarding,
    };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // STEP 6 — Health & Safety Policies
  // ─────────────────────────────────────────────────────────────────────────
  async saveStep6(userId: string, boardingId: string, dto: BoardingStep6Dto) {
    const providerId = await this.getProviderId(userId);
    await this.getOwnedBoarding(boardingId, providerId);

    const boarding = await this.prisma.boardingService.update({
      where: { id: boardingId },
      data: {
        cancellationPolicy: dto.cancellationPolicy,
        vaccinationsUpToDate: dto.vaccinationsUpToDate,
        spayedNeutered: dto.spayedNeutered,
        goodWithOtherPets: dto.goodWithOtherPets,
        houseTrained: dto.houseTrained,
        nonAggressive: dto.nonAggressive,
        puppiesWelcome: dto.puppiesWelcome,
        preferredVet: dto.preferredVet,
        emergencyPlan: dto.emergencyPlan,
      },
    });

    return {
      success: true,
      message: 'Step 6 saved.',
      boardingId: boarding.id,
      data: boarding,
    };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // STEP 7 — Gallery Images
  // ─────────────────────────────────────────────────────────────────────────
  async saveStep7(userId: string, boardingId: string, dto: BoardingStep7Dto) {
    const providerId = await this.getProviderId(userId);
    await this.getOwnedBoarding(boardingId, providerId);

    const boarding = await this.prisma.boardingService.update({
      where: { id: boardingId },
      data: {
        galleryImages: dto.galleryImages || [],
      },
    });

    return {
      success: true,
      message: 'Gallery images saved successfully.',
      boardingId: boarding.id,
      data: boarding,
    };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // CREATE DRAFT — starts a brand-new draft record from whatever partial
  // data is provided. Use this for a true "save as draft from scratch"
  // entry point (no boardingId yet).
  // ─────────────────────────────────────────────────────────────────────────
  async createDraft(userId: string, payload: DraftPayload) {
    const providerId = await this.getProviderId(userId);

    const boarding = await this.prisma.boardingService.create({
      data: {
        providerId,
        headline: payload.headline ?? '',
        title: payload.title ?? '',
        description: payload.description ?? null,
        yearsExperience: payload.yearsExperience ?? 0,
        isDraft: true,
        status: 'DRAFT',
        ...this.buildDraftUpdateData(payload),
      },
    });

    return {
      success: true,
      message: 'Draft created.',
      boardingId: boarding.id,
      data: boarding,
    };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // UPDATE DRAFT — saves whatever partial data is provided onto an
  // EXISTING draft record, identified by boardingId.
  // ─────────────────────────────────────────────────────────────────────────
  async updateDraft(userId: string, boardingId: string, payload: DraftPayload) {
    const providerId = await this.getProviderId(userId);
    await this.getOwnedBoarding(boardingId, providerId);

    const boarding = await this.prisma.boardingService.update({
      where: { id: boardingId },
      data: { ...this.buildDraftUpdateData(payload), isDraft: true },
    });

    return {
      success: true,
      message: 'Draft updated.',
      boardingId: boarding.id,
      data: boarding,
    };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // GET — list every boarding record owned by the logged-in provider
  // (drafts + active listings).
  // ─────────────────────────────────────────────────────────────────────────
  async getAllMyBoardings(userId: string) {
    const providerId = await this.getProviderId(userId);

    const boardings = await this.prisma.boardingService.findMany({
      where: { providerId },
      orderBy: { createdAt: 'desc' },
    });

    return { success: true, data: boardings };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // GET — fetch ONE specific boarding record owned by the logged-in
  // provider, by its id.
  // ─────────────────────────────────────────────────────────────────────────
  async getMyBoardingById(userId: string, boardingId: string) {
    const providerId = await this.getProviderId(userId);
    const boarding = await this.getOwnedBoarding(boardingId, providerId);
    return { success: true, data: boarding };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // PUBLISH — mark a specific boarding record as ACTIVE (all steps done)
  // ─────────────────────────────────────────────────────────────────────────
  async publish(userId: string, boardingId: string) {
    const providerId = await this.getProviderId(userId);
    const existing = await this.getOwnedBoarding(boardingId, providerId);

    // Basic completeness check
    if (!existing.headline || !existing.title) {
      throw new ForbiddenException(
        'Complete all required steps before publishing.',
      );
    }
    if (!existing.pricePerNight) {
      throw new ForbiddenException('Set your pricing before publishing.');
    }

    const boarding = await this.prisma.boardingService.update({
      where: { id: boardingId },
      data: { isDraft: false, status: 'ACTIVE' },
    });

    return {
      success: true,
      message: 'Boarding service published successfully.',
      data: boarding,
    };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // DELETE — remove ONE specific boarding record
  // ─────────────────────────────────────────────────────────────────────────
  async remove(userId: string, boardingId: string) {
    const providerId = await this.getProviderId(userId);
    await this.getOwnedBoarding(boardingId, providerId);

    await this.prisma.boardingService.delete({ where: { id: boardingId } });

    return { success: true, message: 'Boarding service deleted.' };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // TOGGLE STATUS — pause an ACTIVE listing, or resume a PAUSED one
  // ─────────────────────────────────────────────────────────────────────────
  async toggleStatus(userId: string, boardingId: string) {
    const providerId = await this.getProviderId(userId);
    const record = await this.getOwnedBoarding(boardingId, providerId);

    if (record.isDraft) {
      throw new ForbiddenException(
        'Cannot pause a draft listing. Publish it first.',
      );
    }

    const newStatus = record.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';

    const updated = await this.prisma.boardingService.update({
      where: { id: boardingId },
      data: { status: newStatus },
    });

    return {
      success: true,
      message: `Boarding service ${newStatus === 'ACTIVE' ? 'resumed' : 'paused'}.`,
      data: updated,
    };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // PUBLIC — every active, published boarding listing across all providers
  // ─────────────────────────────────────────────────────────────────────────
  async getAllBoarding() {
    const boardings = await this.prisma.boardingService.findMany({
      where: { status: 'ACTIVE', isDraft: false },
      include: {
        provider: {
          include: {
            user: true,
          },
        },
      },
    });

    return { success: true, data: boardings };
  }
}