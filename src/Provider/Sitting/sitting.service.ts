import { Injectable, NotFoundException } from '@nestjs/common';

import { SittingStep1Dto } from './dto/sitting-step1.dto';
import { PrismaService } from '../../prisma/prisma.service';
import { SittingStep2Dto } from './dto/sitting-step2.dto';
import { SittingStep3Dto } from './dto/sitting-step3.dto';
import { SittingStep4Dto } from './dto/sitting-step4.dto';
import { SittingStep5Dto } from './dto/sitting-step5.dto';
import { SittingStep6Dto } from './dto/sitting-step6.dto';
import { SittingStep7Dto } from './dto/sitting-step7dto';
import { SittingStep8Dto } from './dto/sitting-step8.dto';

@Injectable()
export class SittingService {
  constructor(private prisma: PrismaService) { }

  async saveStep1(providerId: string, dto: SittingStep1Dto) {
    const provider = await this.prisma.provider.findUnique({
      where: { id: providerId },
    });

    if (!provider) throw new NotFoundException('Provider not found');

    const sitting = await this.prisma.sittingService.create({
      data: {
        providerId,
        serviceTitle: dto.serviceTitle,
        description: dto.description,
        yearsExperience: dto.yearsExperience ?? 0,
        currentStep: 1,
        completedPercent: 14,
      },
    });

    return { success: true, message: 'Sitting Service Created Successfully', data: sitting };
  }

  async saveStep2(providerId: string, dto: SittingStep2Dto) {
    const sitting = await this.prisma.sittingService.findFirst({
      where: { providerId },
      orderBy: { createdAt: 'desc' },
    });

    if (!sitting) throw new NotFoundException('Sitting service not found');

    const updated = await this.prisma.sittingService.update({
      where: { id: sitting.id },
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

    return { success: true, message: 'Step 2 Saved Successfully', data: updated };
  }

  async saveStep3(providerId: string, dto: SittingStep3Dto) {
    const sitting = await this.prisma.sittingService.findFirst({
      where: { providerId },
      orderBy: { createdAt: 'desc' },
    });

    if (!sitting) throw new NotFoundException('Sitting service not found');

    const updated = await this.prisma.sittingService.update({
      where: { id: sitting.id },
      data: {
        stayType: dto.stayType,
        currentStep: 3,
        completedPercent: 43,
      },
    });

    return { success: true, message: 'Step 3 Saved Successfully', data: updated };
  }

  async saveStep4(providerId: string, dto: SittingStep4Dto) {
    const sitting = await this.prisma.sittingService.findFirst({
      where: { providerId },
      orderBy: { createdAt: 'desc' },
    });

    if (!sitting) throw new NotFoundException('Sitting service not found');

    const updated = await this.prisma.sittingService.update({
      where: { id: sitting.id },
      data: {
        basePrice: dto.basePrice,
        extraPetPrice: dto.extraPetPrice,
        holidayPricing: dto.holidayPricing,
        peakIncrease: dto.peakIncrease ?? 0,
        currentStep: 4,
        completedPercent: 57,
      },
    });

    return { success: true, message: 'Step 4 Saved Successfully', data: updated };
  }

  async saveStep5(providerId: string, dto: SittingStep5Dto) {
    const sitting = await this.prisma.sittingService.findFirst({
      where: { providerId },
      orderBy: { createdAt: 'desc' },
    });

    if (!sitting) throw new NotFoundException('Sitting service not found');

    const updated = await this.prisma.sittingService.update({
      where: { id: sitting.id },
      data: {
        workingDay: dto.workingDay,
        morning: dto.morning,
        afternoon: dto.afternoon,
        evening: dto.evening,
        currentStep: 5,
        completedPercent: 71,
      },
    });

    return { success: true, message: 'Step 5 Saved Successfully', data: updated };
  }

  async saveStep6(providerId: string, dto: SittingStep6Dto) {
    const sitting = await this.prisma.sittingService.findFirst({
      where: { providerId },
      orderBy: { createdAt: 'desc' },
    });

    if (!sitting) throw new NotFoundException('Sitting service not found');

    const updated = await this.prisma.sittingService.update({
      where: { id: sitting.id },
      data: {
        workingDay: dto.workingDay,
        startTime: dto.startTime,
        endTime: dto.endTime,
        slotDurationMinutes: dto.slotDurationMinutes,
        slotCount: dto.slotCount,
        bufferMinutes: dto.bufferMinutes,
        breakEnabled: dto.breakEnabled,
        breakStart: dto.breakStart,
        breakEnd: dto.breakEnd,
        currentStep: 6,
        completedPercent: 86,
      },
    });

    return { success: true, message: 'Step 6 Saved Successfully', data: updated };
  }

  async saveStep7(providerId: string, dto: SittingStep7Dto) {
    const sitting = await this.prisma.sittingService.findFirst({
      where: { providerId },
      orderBy: { createdAt: 'desc' },
    });

    if (!sitting) throw new NotFoundException('Sitting service not found');

    const updated = await this.prisma.sittingService.update({
      where: { id: sitting.id },
      data: {
        cancellationPolicy: dto.cancellationPolicy,
        petRequirements: dto.petRequirements,
        currentStep: 7,
        completedPercent: 100,
      },
    });

    return { success: true, message: 'Step 7 Saved Successfully', data: updated };
  }

  async saveStep8(providerId: string, dto: SittingStep8Dto) {
    const sitting = await this.prisma.sittingService.findFirst({
      where: { providerId },
      orderBy: { createdAt: 'desc' },
    });

    if (!sitting) throw new NotFoundException('Sitting service not found');

    const updated = await this.prisma.sittingService.update({
      where: { id: sitting.id },
      data: { galleryImages: dto.galleryImages },
    });

    return { success: true, message: 'Gallery Saved Successfully', data: updated };
  }

  async getReview(providerId: string) {
    const sitting = await this.prisma.sittingService.findFirst({
      where: { providerId },
      orderBy: { createdAt: 'desc' },
    });

    if (!sitting) throw new NotFoundException('Sitting service not found');

    return {
      success: true,
      data: {
        title: sitting.serviceTitle,
        serviceType: 'SITTING',
        description: sitting.description,
        experienceYears: sitting.yearsExperience,
        skills: sitting.skills ?? [],
        petTypes: sitting.petType ? [sitting.petType] : [],
        weightRanges: sitting.acceptedSizes ?? [],
        aggressivePetsAccepted: sitting.aggressivePets ?? false,
        stayType: sitting.stayType ?? 'OWNER_HOME',
        availableDays: sitting.workingDay ? [sitting.workingDay] : [],
        workingHoursStart: sitting.startTime ?? '—',
        workingHoursEnd: sitting.endTime ?? '—',
        cancellationPolicy: sitting.cancellationPolicy ?? '—',
        gracePeriodMinutes: 0,
        autoCancelUnpaid: false,
        galleryImageUrls: sitting.galleryImages ?? [],
      },
    };
  }

  async getSitters(filters: {
    petType?: string;
    stayType?: string;
    minPrice?: number;
    maxPrice?: number;
    minRating?: number;
  }) {
    const where: any = {};
    if (filters.petType) where.petType = filters.petType;
    if (filters.stayType) where.stayType = filters.stayType;
    if (filters.minPrice || filters.maxPrice) {
      where.basePrice = {};
      if (filters.minPrice) where.basePrice.gte = filters.minPrice;
      if (filters.maxPrice) where.basePrice.lte = filters.maxPrice;
    }

    const sitters = await this.prisma.sittingService.findMany({
      where,
      include: { provider: true },
    });

    return {
      success: true,
      data: sitters
        .map((s) => ({
          id: s.id,
          providerId: s.providerId,
          name: s.provider?.fullName ?? 'Unknown',
          location: s.provider?.city ?? '',
          rating: 5, // hardcoded — see note below
          pricePerHour: s.basePrice ?? 0,
          completedBookings: 0,
          skills: s.skills ?? [],
          profileImage:
            s.galleryImages.length > 0
              ? s.galleryImages[0]
              : null,
          badge: 'Top Rated',
        }))
        .filter((s) => !filters.minRating || s.rating >= filters.minRating),
    };
  }

  async getSitterDetails(id: string) {
    const sitter = await this.prisma.sittingService.findUnique({
      where: { id },
      include: {
        provider: true,
      },
    });

    if (!sitter) {
      throw new NotFoundException('Sitter not found');
    }

    // Fetch completed reviews for this sitting service
    const reviewedBookings = await this.prisma.booking.findMany({
      where: {
        sittingId: id,
        rating: { not: null },
      },
      orderBy: { updatedAt: 'desc' },
      include: {
        userProfile: {
          select: {
            fullName: true,
            profileImage: true,
          },
        },
      },
    });

    const reviews = reviewedBookings.map((b) => {
      let durationStr = 'Pet Sitting';
      if (b.bookingType === 'WALKING') {
        durationStr = `${b.walkDuration ?? 30} mins walk`;
      } else if (b.bookingType === 'GROOMING') {
        durationStr = `${b.durationMinutes ?? 60} mins grooming`;
      } else if (b.bookingType === 'BOARDING') {
        durationStr = `${b.nights ?? 1} night${b.nights === 1 ? '' : 's'} boarding`;
      }

      return {
        reviewerName: b.userProfile?.fullName ?? 'Customer',
        reviewerAvatar: b.userProfile?.profileImage ?? null,
        rating: b.rating,
        date: b.updatedAt.toISOString().split('T')[0], // e.g. "2026-07-03"
        duration: durationStr,
        comment: b.reviewComment ?? '',
      };
    });

    // Calculate rating
    const ratingSum = reviewedBookings.reduce((sum, b) => sum + (b.rating ?? 5), 0);
    const avgRating = reviewedBookings.length > 0 ? ratingSum / reviewedBookings.length : 5.0;

    // Completed bookings count
    const completedBookingsCount = await this.prisma.booking.count({
      where: {
        sittingId: id,
        status: 'COMPLETED',
      },
    });

    return {
      success: true,
      data: {
        id: sitter.id,
        name: sitter.provider?.fullName ?? '',
        rating: avgRating,
        pricePerHour: sitter.basePrice ?? 0,
        completedBookings: completedBookingsCount,

        profileImage:
          sitter.galleryImages.length > 0
            ? sitter.galleryImages[0]
            : null,

        coverImage:
          sitter.galleryImages.length > 0
            ? sitter.galleryImages[0]
            : null,

        experienceYears: sitter.yearsExperience ?? 0,
        petsDone: completedBookingsCount,

        about: sitter.description ?? '',

        skills: sitter.skills ?? [],

        petTypes: sitter.petType ? [sitter.petType] : [],

        weightRanges: sitter.acceptedSizes ?? [],

        supervision24h: true,

        emergencyTransport: false,

        reviews: reviews,
      },
    };
  }


  async getSitterBookedDates(sitterId: string) {
    const bookings = await this.prisma.booking.findMany({
      where: {
        sittingId: sitterId,
        status: { notIn: ['CANCELLED', 'REJECTED'] },
      } as any,
      select: {
        appointmentDate: true,
      },
    });

    const dates = bookings
      .map((b) => b.appointmentDate)
      .filter((d): d is Date => d !== null)
      .map((d) => {
        const year = d.getUTCFullYear();
        const monthStr = (d.getUTCMonth() + 1).toString().padStart(2, '0');
        const dayStr = d.getUTCDate().toString().padStart(2, '0');
        return `${year}-${monthStr}-${dayStr}`;
      });

    return { success: true, data: dates };
  }

  async getSitterTimeSlots(sitterId: string, dateStr: string, durationStr: string) {
    const sitter = await this.prisma.sittingService.findUnique({
      where: { id: sitterId },
    });
    if (!sitter) {
      throw new NotFoundException('Sitter not found.');
    }

    const dateParts = dateStr.split('-');
    const year = parseInt(dateParts[0]);
    const month = parseInt(dateParts[1]) - 1;
    const day = parseInt(dateParts[2]);
    const date = new Date(year, month, day);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
    const shortDayName = dayName.substring(0, 3); // e.g. "Wed"

    const isWorkingDay =
      !sitter.workingDay ||
      sitter.workingDay.toLowerCase().includes(dayName.toLowerCase()) ||
      sitter.workingDay.toLowerCase().includes(shortDayName.toLowerCase());

    if (!isWorkingDay) {
      return { success: true, data: [] };
    }

    const slots = [];
    if (sitter.morning) slots.push({ time: '09:00 AM', available: true });
    if (sitter.afternoon) {
      slots.push({ time: '11:00 AM', available: true });
      slots.push({ time: '01:30 PM', available: true });
      slots.push({ time: '02:00 PM', available: true });
    }
    if (sitter.evening) slots.push({ time: '04:00 PM', available: true });

    if (slots.length === 0) {
      slots.push({ time: '09:00 AM', available: true });
      slots.push({ time: '10:30 AM', available: true });
      slots.push({ time: '11:00 AM', available: true });
      slots.push({ time: '01:30 PM', available: true });
      slots.push({ time: '02:00 PM', available: true });
      slots.push({ time: '04:00 PM', available: true });
    }

    // Filter slots already booked on this day
    const startOfDay = new Date(year, month, day, 0, 0, 0);
    const endOfDay = new Date(year, month, day, 23, 59, 59);

    const booked = await this.prisma.booking.findMany({
      where: {
        sittingId: sitterId,
        bookingType: 'SITTING' as any,
        status: { notIn: ['CANCELLED', 'REJECTED'] },
        appointmentDate: {
          gte: startOfDay,
          lte: endOfDay,
        },
      } as any,
      select: {
        appointmentTime: true,
      },
    });

    const bookedTimes = new Set(booked.map((b) => b.appointmentTime).filter((t): t is string => t !== null));

    const mapped = slots.map((s) => ({
      time: s.time,
      available: !bookedTimes.has(s.time),
    }));

    return { success: true, data: mapped };
  }
}

