import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ValidatePromoDto } from './dto/validate-promo.dto';
import { CreateBookingDto } from './dto/reate-booking.dto';
import { CreateGroomingBookingDto } from './dto/create-grooming-booking.dto';
import { CreateWalkingBookingDto } from './dto/create-walking-booking.dto';
import { CreateSittingBookingDto } from './dto/create-sitting-booking.dto';

// Hardcoded promo codes — replace with a DB table if needed
const PROMO_CODES: Record<string, number> = {
  PETAPP10: 10,
  WELCOME20: 20,
  SAVE50: 50,
};

const SERVICE_FEE_RATE = 0.05625;

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  // ─── Helper: resolve userProfileId from userId ───────────────────────────
  private async getUserProfileId(userId: string): Promise<string> {
    const profile = await this.prisma.userProfile.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (!profile) {
      throw new NotFoundException(
        'User profile not found. Complete setup first.',
      );
    }
    return profile.id;
  }

  // ─────────────────────────────────────────────────────────────────────────
  // VALIDATE PROMO CODE
  // ─────────────────────────────────────────────────────────────────────────
  async validatePromo(dto: ValidatePromoDto) {
    const code = dto.code.trim().toUpperCase();
    const discount = PROMO_CODES[code];

    if (!discount) {
      throw new BadRequestException('Invalid or expired promo code.');
    }

    return {
      success: true,
      message: 'Promo code is valid.',
      data: { code, discount: Math.min(discount, dto.total) },
    };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // PRE-CHECK SLOT AVAILABILITY (Called BEFORE payment / order creation)
  // ─────────────────────────────────────────────────────────────────────────
  async validateAvailability(bookingType: string, data: any) {
    if (!data) return { available: true, message: 'Slot is available.' };

    const bType = (bookingType || data.bookingType || '').toUpperCase();

    if (bType === 'BOARDING' || data.boardingId) {
      if (data.boardingId) {
        const boarding = await this.prisma.boardingService.findUnique({
          where: { id: data.boardingId },
        });
        if (!boarding) throw new NotFoundException('Boarding service not found.');
        if (boarding.status !== 'ACTIVE' || boarding.isDraft) {
          throw new BadRequestException('This boarding service is not currently available.');
        }
      }

      if (data.checkIn && data.checkOut && data.boardingId) {
        const checkInDate = new Date(data.checkIn);
        const checkOutDate = new Date(data.checkOut);
        const conflict = await this.prisma.booking.findFirst({
          where: {
            boardingId: data.boardingId,
            status: { notIn: ['CANCELLED', 'REJECTED'] },
            AND: [
              { checkIn: { lt: checkOutDate } },
              { checkOut: { gt: checkInDate } },
            ],
          },
        });
        if (conflict) {
          throw new BadRequestException('Selected dates are not available. Please choose different dates.');
        }
      }
    } else if (bType === 'GROOMING' || data.groomingId) {
      if (data.groomingId) {
        const grooming = await this.prisma.groomingService.findUnique({
          where: { id: data.groomingId },
        });
        if (!grooming) throw new NotFoundException('Grooming service not found.');
      }

      if (data.appointmentDate && data.appointmentTime && data.durationMinutes && data.groomingId) {
        const appointmentDate = new Date(data.appointmentDate);
        const startMinutes = this.parseTimeToMinutes(data.appointmentTime);
        const endMinutes = startMinutes + data.durationMinutes;

        const dayStart = new Date(appointmentDate.getFullYear(), appointmentDate.getMonth(), appointmentDate.getDate());
        const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

        const sameDayBookings = await this.prisma.booking.findMany({
          where: {
            groomingId: data.groomingId,
            bookingType: 'GROOMING',
            status: { notIn: ['CANCELLED', 'REJECTED'] },
            appointmentDate: { gte: dayStart, lt: dayEnd },
          },
        });

        const hasConflict = sameDayBookings.some((b) => {
          if (!b.appointmentTime || !b.durationMinutes) return false;
          const bStart = this.parseTimeToMinutes(b.appointmentTime);
          const bEnd = bStart + b.durationMinutes;
          return startMinutes < bEnd && endMinutes > bStart;
        });

        if (hasConflict) {
          throw new BadRequestException('Selected time slot is no longer available. Please choose another time slot.');
        }
      }
    } else if (bType === 'WALKING' || data.walkingId) {
      if (data.walkingId) {
        const walking = await this.prisma.walkingService.findUnique({
          where: { id: data.walkingId },
        });
        if (!walking) throw new NotFoundException('Walking service not found.');
      }
      if (data.walkDate && data.walkTime && data.walkDuration && data.walkingId) {
        const walkDate = new Date(data.walkDate);
        const startMinutes = this.parseTimeToMinutes(data.walkTime);
        const endMinutes = startMinutes + data.walkDuration;

        const dayStart = new Date(walkDate.getFullYear(), walkDate.getMonth(), walkDate.getDate());
        const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

        const sameDayBookings = await this.prisma.booking.findMany({
          where: {
            walkingId: data.walkingId,
            bookingType: 'WALKING',
            status: { notIn: ['CANCELLED', 'REJECTED'] },
            walkDate: { gte: dayStart, lt: dayEnd },
          },
        });

        const hasConflict = sameDayBookings.some((b) => {
          if (!b.walkTime || !b.walkDuration) return false;
          const bStart = this.parseTimeToMinutes(b.walkTime);
          const bEnd = bStart + b.walkDuration;
          return startMinutes < bEnd && endMinutes > bStart;
        });

        if (hasConflict) {
          throw new BadRequestException('Selected walking time slot is no longer available. Please choose another time slot.');
        }
      }
    } else if (bType === 'SITTING' || data.sittingId) {
      if (data.sittingId) {
        const sitting = await this.prisma.sittingService.findUnique({
          where: { id: data.sittingId },
        });
        if (!sitting) throw new NotFoundException('Sitting service not found.');
      }
      if (data.appointmentDate && data.appointmentTime && data.durationMinutes && data.sittingId) {
        const apptDate = new Date(data.appointmentDate);
        const startMinutes = this.parseTimeToMinutes(data.appointmentTime);
        const endMinutes = startMinutes + data.durationMinutes;

        const dayStart = new Date(apptDate.getFullYear(), apptDate.getMonth(), apptDate.getDate());
        const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

        const sameDayBookings = await this.prisma.booking.findMany({
          where: {
            sittingId: data.sittingId,
            bookingType: 'SITTING',
            status: { notIn: ['CANCELLED', 'REJECTED'] },
            appointmentDate: { gte: dayStart, lt: dayEnd },
          },
        });

        const hasConflict = sameDayBookings.some((b) => {
          if (!b.appointmentTime || !b.durationMinutes) return false;
          const bStart = this.parseTimeToMinutes(b.appointmentTime);
          const bEnd = bStart + b.durationMinutes;
          return startMinutes < bEnd && endMinutes > bStart;
        });

        if (hasConflict) {
          throw new BadRequestException('Selected sitting time slot is no longer available. Please choose another time slot.');
        }
      }
    }

    return { available: true, message: 'Slot is available.' };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // CREATE BOARDING BOOKING
  // ─────────────────────────────────────────────────────────────────────────
  async createBooking(userId: string, dto: CreateBookingDto) {
    const userProfileId = await this.getUserProfileId(userId);

    const boarding = await this.prisma.boardingService.findUnique({
      where: { id: dto.boardingId },
    });
    if (!boarding) throw new NotFoundException('Boarding service not found.');
    if (boarding.status !== 'ACTIVE' || boarding.isDraft) {
      throw new BadRequestException(
        'This boarding service is not currently available.',
      );
    }

    const pets = await this.prisma.pet.findMany({
      where: { id: { in: dto.petIds }, ownerId: userProfileId },
    });
    if (pets.length !== dto.petIds.length) {
      throw new ForbiddenException(
        'One or more pets do not belong to your profile.',
      );
    }

    const checkInDate = new Date(dto.checkIn);
    const checkOutDate = new Date(dto.checkOut);

    const conflict = await this.prisma.booking.findFirst({
      where: {
        boardingId: dto.boardingId,
        status: { notIn: ['CANCELLED', 'REJECTED'] },
        AND: [
          { checkIn: { lt: checkOutDate } },
          { checkOut: { gt: checkInDate } },
        ],
      },
    });
    if (conflict) {
      throw new BadRequestException(
        'Selected dates are not available. Please choose different dates.',
      );
    }

    let finalDiscount = dto.discount ?? 0;
    if (dto.promoCode) {
      const code = dto.promoCode.trim().toUpperCase();
      const promoDiscount = PROMO_CODES[code];
      if (!promoDiscount) throw new BadRequestException('Invalid promo code.');
      finalDiscount = Math.min(promoDiscount, dto.total);
    }

    const expectedSubtotal =
      boarding.pricePerNight * dto.nights +
      (dto.petIds.length > 1
        ? boarding.extraPetPrice * (dto.petIds.length - 1) * dto.nights
        : 0);
    const expectedServiceFee =
      Math.round(expectedSubtotal * SERVICE_FEE_RATE * 100) / 100;
    const expectedTotal = expectedSubtotal + expectedServiceFee - finalDiscount;

    if (Math.abs(expectedTotal - dto.total) > 1) {
      throw new BadRequestException(
        'Price mismatch detected. Please refresh and try again.',
      );
    }

    const booking = await this.prisma.booking.create({
      data: {
        userProfileId,
        bookingType: 'BOARDING',
        boardingId: dto.boardingId,
        petIds: dto.petIds,
        checkIn: checkInDate,
        checkOut: checkOutDate,
        nights: dto.nights,
        subtotal: expectedSubtotal,
        serviceFee: expectedServiceFee,
        discount: finalDiscount,
        total: expectedTotal,
        paymentMethod: dto.paymentMethod,
        promoCode: dto.promoCode ?? null,
        status: 'CONFIRMED',
        paymentStatus: 'PAID',
      },
      include: {
        boardingService: { include: { provider: { include: { user: true } } } },
      },
    });

    return { success: true, message: 'Booking confirmed successfully.', data: booking };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // CREATE GROOMING BOOKING
  // ─────────────────────────────────────────────────────────────────────────
  async createGroomingBooking(userId: string, dto: CreateGroomingBookingDto) {
    const userProfileId = await this.getUserProfileId(userId);

    const grooming = await this.prisma.groomingService.findUnique({
      where: { id: dto.groomingId },
    });
    if (!grooming) {
      throw new NotFoundException('Grooming service not found.');
    }

    // Validate pets belong to user
    const pets = await this.prisma.pet.findMany({
      where: { id: { in: dto.petIds }, ownerId: userProfileId },
    });
    if (pets.length !== dto.petIds.length) {
      throw new ForbiddenException(
        'One or more pets do not belong to your profile.',
      );
    }

    if (!dto.petIds.length) {
      throw new BadRequestException('Select at least one pet.');
    }

    // Build appointment start/end window for conflict checking
    const appointmentDate = new Date(dto.appointmentDate);
    const startMinutes = this.parseTimeToMinutes(dto.appointmentTime);
    const endMinutes = startMinutes + dto.durationMinutes;

    const sameDayBookings = await this.prisma.booking.findMany({
      where: {
        groomingId: dto.groomingId,
        bookingType: 'GROOMING',
        status: { notIn: ['CANCELLED', 'REJECTED'] },
        appointmentDate: {
          gte: new Date(appointmentDate.toDateString()),
          lt: new Date(
            new Date(appointmentDate.toDateString()).getTime() +
              24 * 60 * 60 * 1000,
          ),
        },
      },
    });

    const hasConflict = sameDayBookings.some((b) => {
      if (!b.appointmentTime || !b.durationMinutes) return false;
      const bStart = this.parseTimeToMinutes(b.appointmentTime);
      const bEnd = bStart + b.durationMinutes;
      return startMinutes < bEnd && endMinutes > bStart;
    });

    if (hasConflict) {
      throw new BadRequestException(
        'Selected time slot is no longer available. Please choose another.',
      );
    }

    // Validate / recalc discount
    let finalDiscount = dto.discount ?? 0;
    if (dto.promoCode) {
      const code = dto.promoCode.trim().toUpperCase();
      const promoDiscount = PROMO_CODES[code];
      if (!promoDiscount) throw new BadRequestException('Invalid promo code.');
      finalDiscount = Math.min(promoDiscount, dto.total);
    }

    // Server-side recalculation of totals from the submitted service list
    const expectedSubtotal = dto.selectedServices.reduce(
      (sum, s) => sum + (Number(s.price) || 0),
      0,
    );
    const expectedServiceFee =
      Math.round(expectedSubtotal * SERVICE_FEE_RATE * 100) / 100;
    const expectedTotal = expectedSubtotal + expectedServiceFee - finalDiscount;

    if (Math.abs(expectedTotal - dto.total) > 1) {
      throw new BadRequestException(
        'Price mismatch detected. Please refresh and try again.',
      );
    }

    const booking = await this.prisma.booking.create({
      data: {
        userProfileId,
        bookingType: 'GROOMING',
        groomingId: dto.groomingId,
        petIds: dto.petIds,
        appointmentDate,
        appointmentTime: dto.appointmentTime,
        durationMinutes: dto.durationMinutes,
        selectedServices: dto.selectedServices as any,
        subtotal: expectedSubtotal,
        serviceFee: expectedServiceFee,
        discount: finalDiscount,
        total: expectedTotal,
        paymentMethod: dto.paymentMethod,
        promoCode: dto.promoCode ?? null,
        status: 'CONFIRMED',
        paymentStatus: 'PAID',
      },
      include: {
        groomingService: { include: { provider: { include: { user: true } } } },
      },
    });

    return {
      success: true,
      message: 'Grooming appointment confirmed successfully.',
      data: booking,
    };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // GET BOOKED SLOTS FOR A GROOMING LISTING ON A GIVEN DATE
  // ─────────────────────────────────────────────────────────────────────────
  async getGroomingBookedSlots(groomingId: string, dateStr: string) {
    const grooming = await this.prisma.groomingService.findUnique({
      where: { id: groomingId },
      select: { id: true },
    });
    if (!grooming) throw new NotFoundException('Grooming listing not found.');

    const dayStart = new Date(dateStr);
    const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

    const bookings = await this.prisma.booking.findMany({
      where: {
        groomingId,
        bookingType: 'GROOMING',
        status: { notIn: ['CANCELLED', 'REJECTED'] },
        appointmentDate: { gte: dayStart, lt: dayEnd },
      },
      select: { appointmentTime: true, durationMinutes: true },
    });

    return {
      success: true,
      data: bookings.map((b) => ({
        time: b.appointmentTime,
        durationMinutes: b.durationMinutes,
      })),
    };
  }

  private parseTimeToMinutes(time: string): number {
    // Accepts "09:00 AM" / "02:30 PM"
    const match = time.trim().match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
    if (!match) return 0;
    let [, hh, mm, ampm] = match;
    let hours = parseInt(hh, 10);
    const minutes = parseInt(mm, 10);
    if (ampm.toUpperCase() === 'PM' && hours !== 12) hours += 12;
    if (ampm.toUpperCase() === 'AM' && hours === 12) hours = 0;
    return hours * 60 + minutes;
  }

  // ─────────────────────────────────────────────────────────────────────────
  // GET MY BOOKINGS (both types)
  // ─────────────────────────────────────────────────────────────────────────
  async getMyBookings(userId: string) {
    const userProfileId = await this.getUserProfileId(userId);

    const bookings = await this.prisma.booking.findMany({
      where: { userProfileId },
      orderBy: { createdAt: 'desc' },
      include: {
        boardingService: { include: { provider: { include: { user: true } } } },
        groomingService: { include: { provider: { include: { user: true } } } },
        walkingService: { include: { provider: { include: { user: true } } } },
        sittingService: { include: { provider: { include: { user: true } } } },
        userProfile: { include: { pets: true } },
      },
    });

    return { success: true, data: bookings };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // GET BOOKING BY ID
  // ─────────────────────────────────────────────────────────────────────────
  async getBookingById(userId: string, bookingId: string) {
    const userProfileId = await this.getUserProfileId(userId);

    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        boardingService: { include: { provider: { include: { user: true } } } },
        groomingService: { include: { provider: { include: { user: true } } } },
        walkingService: { include: { provider: { include: { user: true } } } },
        sittingService: { include: { provider: { include: { user: true } } } },
      },
    });

    if (!booking) throw new NotFoundException('Booking not found.');
    if (booking.userProfileId !== userProfileId) {
      throw new ForbiddenException('Access denied.');
    }

    return { success: true, data: booking };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // CANCEL BOOKING (works for both types)
  // ─────────────────────────────────────────────────────────────────────────
  async cancelBooking(userId: string, bookingId: string) {
    const userProfileId = await this.getUserProfileId(userId);

    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) throw new NotFoundException('Booking not found.');
    if (booking.userProfileId !== userProfileId) {
      throw new ForbiddenException('Access denied.');
    }
    if (booking.status === 'CANCELLED') {
      throw new BadRequestException('Booking is already cancelled.');
    }

    const updated = await this.prisma.booking.update({
      where: { id: bookingId },
      data: { status: 'CANCELLED', paymentStatus: 'REFUNDED' },
    });

    return {
      success: true,
      message: `Booking cancelled successfully. Refund of ₹${updated.total} initiated to your account.`,
      data: updated,
    };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // PUBLIC — booked dates for a boarding listing (calendar greying)
  // ─────────────────────────────────────────────────────────────────────────
  async getBookedDates(boardingId: string) {
    const boarding = await this.prisma.boardingService.findUnique({
      where: { id: boardingId },
      select: { id: true },
    });
    if (!boarding) throw new NotFoundException('Boarding listing not found.');

    const bookings = await this.prisma.booking.findMany({
      where: { boardingId, status: { notIn: ['CANCELLED', 'REJECTED'] } },
      select: { checkIn: true, checkOut: true },
    });

    const bookedDates = new Set<string>();
    for (const b of bookings) {
      if (!b.checkIn || !b.checkOut) continue;
      const cursor = new Date(b.checkIn);
      const end = new Date(b.checkOut);
      while (cursor < end) {
        bookedDates.add(cursor.toISOString().split('T')[0]);
        cursor.setDate(cursor.getDate() + 1);
      }
    }

    return { success: true, data: Array.from(bookedDates) };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // ─────────────────────────────────────────────────────────────────────────
  // CREATE WALKING BOOKING
  // ─────────────────────────────────────────────────────────────────────────
  async createWalkingBooking(userId: string, dto: CreateWalkingBookingDto) {
    const userProfileId = await this.getUserProfileId(userId);

    const walking = await this.prisma.walkingService.findUnique({
      where: { id: dto.walkingId },
    });
    if (!walking) {
      throw new NotFoundException('Walking service not found.');
    }

    // Validate pets belong to user
    const pets = await this.prisma.pet.findMany({
      where: { id: { in: dto.petIds }, ownerId: userProfileId },
    });
    if (pets.length !== dto.petIds.length) {
      throw new ForbiddenException(
        'One or more pets do not belong to your profile.',
      );
    }

    if (!dto.petIds.length) {
      throw new BadRequestException('Select at least one pet.');
    }

    // Validate / recalc discount
    let finalDiscount = dto.discount ?? 0;
    if (dto.promoCode) {
      const code = dto.promoCode.trim().toUpperCase();
      const promoDiscount = PROMO_CODES[code];
      if (!promoDiscount) throw new BadRequestException('Invalid promo code.');
      finalDiscount = Math.min(promoDiscount, dto.total);
    }

    // Server-side recalculation of totals
    const pricePerWalk = walking.pricePerWalk ?? 25.0;
    const durationHours = dto.walkDuration / 60.0;
    const expectedSubtotal = pricePerWalk * durationHours;
    const expectedServiceFee =
      Math.round(expectedSubtotal * SERVICE_FEE_RATE * 100) / 100;
    const expectedTotal = expectedSubtotal + expectedServiceFee - finalDiscount;

    if (Math.abs(expectedTotal - dto.total) > 2) {
      throw new BadRequestException(
        'Price mismatch detected. Please refresh and try again.',
      );
    }

    const booking = await this.prisma.booking.create({
      data: {
        userProfileId,
        bookingType: 'WALKING',
        walkingId: dto.walkingId,
        petIds: dto.petIds,
        walkDate: new Date(dto.walkDate),
        walkTime: dto.walkTime,
        walkDuration: dto.walkDuration,
        subtotal: expectedSubtotal,
        serviceFee: expectedServiceFee,
        discount: finalDiscount,
        total: expectedTotal,
        paymentMethod: dto.paymentMethod,
        promoCode: dto.promoCode ?? null,
        status: 'CONFIRMED',
        paymentStatus: 'PAID',
      },
      include: {
        walkingService: { include: { provider: { include: { user: true } } } },
      },
    });

    return {
      success: true,
      message: 'Walking appointment confirmed successfully.',
      data: booking,
    };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // CREATE SITTING BOOKING
  // ─────────────────────────────────────────────────────────────────────────
  async createSittingBooking(userId: string, dto: CreateSittingBookingDto) {
    const userProfileId = await this.getUserProfileId(userId);

    const sitting = await this.prisma.sittingService.findUnique({
      where: { id: dto.sittingId },
    });
    if (!sitting) {
      throw new NotFoundException('Sitting service not found.');
    }

    // Validate pets belong to user
    const pets = await this.prisma.pet.findMany({
      where: { id: { in: dto.petIds }, ownerId: userProfileId },
    });
    if (pets.length !== dto.petIds.length) {
      throw new ForbiddenException(
        'One or more pets do not belong to your profile.',
      );
    }

    if (!dto.petIds.length) {
      throw new BadRequestException('Select at least one pet.');
    }

    // Validate / recalc discount
    let finalDiscount = dto.discount ?? 0;
    if (dto.promoCode) {
      const code = dto.promoCode.trim().toUpperCase();
      const promoDiscount = PROMO_CODES[code];
      if (!promoDiscount) throw new BadRequestException('Invalid promo code.');
      finalDiscount = Math.min(promoDiscount, dto.total);
    }

    // Server-side recalculation of totals
    const basePrice = sitting.basePrice ?? 25.0;
    const durationHours = dto.durationMinutes / 60.0;
    const expectedSubtotal = basePrice * durationHours;
    const expectedServiceFee =
      Math.round(expectedSubtotal * SERVICE_FEE_RATE * 100) / 100;
    const expectedTotal = expectedSubtotal + expectedServiceFee - finalDiscount;

    if (Math.abs(expectedTotal - dto.total) > 2) {
      throw new BadRequestException(
        'Price mismatch detected. Please refresh and try again.',
      );
    }

    const booking = await this.prisma.booking.create({
      data: {
        userProfileId,
        bookingType: 'SITTING',
        sittingId: dto.sittingId,
        petIds: dto.petIds,
        appointmentDate: new Date(dto.appointmentDate),
        appointmentTime: dto.appointmentTime,
        durationMinutes: dto.durationMinutes,
        subtotal: expectedSubtotal,
        serviceFee: expectedServiceFee,
        discount: finalDiscount,
        total: expectedTotal,
        paymentMethod: dto.paymentMethod,
        promoCode: dto.promoCode ?? null,
        status: 'CONFIRMED',
        paymentStatus: 'PAID',
      },
      include: {
        sittingService: { include: { provider: { include: { user: true } } } },
      },
    });

    return {
      success: true,
      message: 'Sitting appointment confirmed successfully.',
      data: booking,
    };
  }

  // GET BOOKINGS FOR PROVIDER — across all boarding + grooming + walking + sitting listings
  // ─────────────────────────────────────────────────────────────────────────
  async getProviderBookings(userId: string) {
    const provider = await this.prisma.provider.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (!provider) {
      throw new NotFoundException(
        'Provider profile not found. Complete onboarding first.',
      );
    }

    const bookings = await this.prisma.booking.findMany({
      where: {
        OR: [
          { boardingService: { providerId: provider.id } },
          { groomingService: { providerId: provider.id } },
          { walkingService: { providerId: provider.id } },
          { sittingService: { providerId: provider.id } },
        ],
      },
      orderBy: { createdAt: 'desc' },
      include: {
        boardingService: { select: { id: true, title: true, headline: true } },
        groomingService: {
          select: { id: true, serviceTitle: true, serviceHeadline: true },
        },
        walkingService: {
          select: { id: true, serviceTitle: true, description: true },
        },
        sittingService: {
          select: { id: true, serviceTitle: true, description: true },
        },
        userProfile: {
          select: {
            id: true,
            fullName: true,
            profileImage: true,
            address: true,
            city: true,
            user: { select: { phone: true } },
            pets: {
              select: {
                id: true,
                petName: true,
                petType: true,
                breed: true,
                imageUrl: true,
                vaccinated: true,
                medicalNotes: true,
              },
            },
          },
        },
      },
    });

    return { success: true, data: bookings };
  }

  async getProviderReviews(userId: string) {
    const provider = await this.prisma.provider.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (!provider) {
      throw new NotFoundException(
        'Provider profile not found. Complete onboarding first.',
      );
    }

    const bookings = await this.prisma.booking.findMany({
      where: {
        OR: [
          { boardingService: { providerId: provider.id } },
          { groomingService: { providerId: provider.id } },
          { walkingService: { providerId: provider.id } },
          { sittingService: { providerId: provider.id } },
        ],
        rating: { not: null },
      },
      orderBy: { updatedAt: 'desc' },
      include: {
        boardingService: { select: { id: true, title: true, headline: true } },
        groomingService: {
          select: { id: true, serviceTitle: true, serviceHeadline: true },
        },
        walkingService: {
          select: { id: true, serviceTitle: true, description: true },
        },
        sittingService: {
          select: { id: true, serviceTitle: true, description: true },
        },
        userProfile: {
          select: {
            id: true,
            fullName: true,
            profileImage: true,
          },
        },
      },
    });

    return { success: true, data: bookings };
  }

  async getProviderEarnings(userId: string) {
    const provider = await this.prisma.provider.findUnique({
      where: { userId },
      include: {
        boardingServices: { select: { id: true } },
        groomingServices: { select: { id: true } },
        walkingServices: { select: { id: true } },
        sittingServices: { select: { id: true } },
      },
    });
    if (!provider) {
      throw new NotFoundException('Provider profile not found.');
    }

    const providerServiceIds = {
      boarding: provider.boardingServices.map((s) => s.id),
      grooming: provider.groomingServices.map((s) => s.id),
      walking: provider.walkingServices.map((s) => s.id),
      sitting: provider.sittingServices.map((s) => s.id),
    };

    const bookings = await this.prisma.booking.findMany({
      where: {
        OR: [
          { boardingId: { in: providerServiceIds.boarding } },
          { groomingId: { in: providerServiceIds.grooming } },
          { walkingId: { in: providerServiceIds.walking } },
          { sittingId: { in: providerServiceIds.sitting } },
        ],
      },
      orderBy: { updatedAt: 'desc' },
      include: {
        userProfile: { select: { fullName: true } },
        boardingService: { select: { title: true } },
        groomingService: { select: { serviceTitle: true } },
        walkingService: { select: { serviceTitle: true } },
        sittingService: { select: { serviceTitle: true } },
      },
    });

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    let totalRevenue = 0;
    let platformFees = 0;
    let processing = 0;
    let monthEarnings = 0;
    let bookingsCount = 0;

    const transactionsList: any[] = [];

    for (const b of bookings) {
      const isCompleted = b.status === 'COMPLETED';
      const isProcessing = b.status === 'CONFIRMED' || b.status === 'CHECKED_IN';

      if (isCompleted) {
        totalRevenue += b.subtotal;
        const fee = b.subtotal * 0.10;
        platformFees += fee;
        bookingsCount += 1;

        const updateDate = new Date(b.updatedAt);
        if (updateDate.getMonth() === currentMonth && updateDate.getFullYear() === currentYear) {
          monthEarnings += (b.subtotal - fee);
        }
      } else if (isProcessing) {
        processing += b.subtotal;
      }

      // Title logic
      let serviceTitle = '';
      if (b.bookingType === 'BOARDING' && b.boardingService) {
        serviceTitle = b.boardingService.title;
      } else if (b.bookingType === 'GROOMING' && b.groomingService) {
        serviceTitle = b.groomingService.serviceTitle ?? 'Grooming';
      } else if (b.bookingType === 'WALKING' && b.walkingService) {
        serviceTitle = b.walkingService.serviceTitle ?? 'Walking';
      } else if (b.bookingType === 'SITTING' && b.sittingService) {
        serviceTitle = b.sittingService.serviceTitle ?? 'Sitting';
      } else {
        serviceTitle = b.bookingType;
      }


      const clientName = b.userProfile?.fullName ?? 'Client';

      // 1. Incoming Booking Transaction
      transactionsList.push({
        id: `${b.id}-incoming`,
        title: `${serviceTitle} — ${clientName}`,
        date: b.updatedAt,
        amount: b.subtotal,
        status: isCompleted ? 'AVAILABLE' : 'PENDING',
        statusSub: isCompleted ? '' : 'AVAIL IN 24H',
        isIncoming: true,
      });

      // 2. Outgoing Platform Fee Transaction
      transactionsList.push({
        id: `${b.id}-fee`,
        title: 'Platform Fee',
        date: b.updatedAt,
        amount: -(b.subtotal * 0.10),
        status: isCompleted ? 'COMPLETED' : 'PENDING',
        statusSub: isCompleted ? '' : 'AVAIL IN 24H',
        isIncoming: false,
      });
    }

    const readyToWithdraw = totalRevenue - platformFees;

    return {
      success: true,
      data: {
        readyToWithdraw,
        processing,
        totalRevenue,
        platformFees,
        quickStats: {
          total: readyToWithdraw,
          month: monthEarnings,
          bookingsCount,
        },
        bankAccount: {
          holderName: provider.accountHolderName ?? 'Not Added',
          accountNumber: provider.accountNumber ?? 'Not Added',
          bankName: provider.bankName ?? 'Not Added',
          ifscCode: provider.ifscCode ?? 'Not Added',
        },
        transactions: transactionsList,
      },
    };
  }



  // ─────────────────────────────────────────────────────────────────────────
  // START SERVICE (Provider only)
  // ─────────────────────────────────────────────────────────────────────────
  async startService(userId: string, bookingId: string, otp: string) {
    const provider = await this.prisma.provider.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (!provider) {
      throw new NotFoundException('Provider profile not found.');
    }

    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        boardingService: true,
        groomingService: true,
        walkingService: true,
        sittingService: true,
      },
    });

    if (!booking) throw new NotFoundException('Booking not found.');

    const serviceProviderId =
      booking.boardingService?.providerId ||
      booking.groomingService?.providerId ||
      booking.walkingService?.providerId ||
      booking.sittingService?.providerId;

    if (serviceProviderId !== provider.id) {
      throw new ForbiddenException('Access denied. You are not the provider for this booking.');
    }

    if (booking.status !== 'CONFIRMED') {
      throw new BadRequestException('Booking must be CONFIRMED to start the service.');
    }

    // Update status to CHECKED_IN
    const updated = await this.prisma.booking.update({
      where: { id: bookingId },
      data: { status: 'CHECKED_IN' },
    });

    return {
      success: true,
      message: 'Service started successfully.',
      data: updated,
    };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // COMPLETE SERVICE (Provider only)
  // ─────────────────────────────────────────────────────────────────────────
  async completeService(userId: string, bookingId: string) {
    const provider = await this.prisma.provider.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (!provider) {
      throw new NotFoundException('Provider profile not found.');
    }

    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        boardingService: true,
        groomingService: true,
        walkingService: true,
        sittingService: true,
      },
    });

    if (!booking) throw new NotFoundException('Booking not found.');

    const serviceProviderId =
      booking.boardingService?.providerId ||
      booking.groomingService?.providerId ||
      booking.walkingService?.providerId ||
      booking.sittingService?.providerId;

    if (serviceProviderId !== provider.id) {
      throw new ForbiddenException('Access denied. You are not the provider for this booking.');
    }

    if (booking.status !== 'CHECKED_IN') {
      throw new BadRequestException('Service must be started (CHECKED_IN) to complete it.');
    }

    // Update status to COMPLETED
    const updated = await this.prisma.booking.update({
      where: { id: bookingId },
      data: { status: 'COMPLETED' },
    });

    return {
      success: true,
      message: 'Service completed successfully.',
      data: updated,
    };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // SUBMIT REVIEW (User only)
  // ─────────────────────────────────────────────────────────────────────────
  async submitReview(
    userId: string,
    bookingId: string,
    rating: number,
    reviewComment: string,
    reviewTags: string[],
  ) {
    const userProfileId = await this.getUserProfileId(userId);

    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) throw new NotFoundException('Booking not found.');
    if (booking.userProfileId !== userProfileId) {
      throw new ForbiddenException('Access denied. You do not own this booking.');
    }

    if (booking.status !== 'COMPLETED') {
      throw new BadRequestException('Reviews can only be submitted for completed bookings.');
    }

    if (rating < 1 || rating > 5) {
      throw new BadRequestException('Rating must be between 1 and 5 stars.');
    }

    const updated = await this.prisma.booking.update({
      where: { id: bookingId },
      data: {
        rating,
        reviewComment,
        reviewTags,
      },
    });

    return {
      success: true,
      message: 'Review submitted successfully.',
      data: updated,
    };
  }
}
