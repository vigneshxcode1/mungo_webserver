// payment.controller.ts
import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';

import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PaymentService } from './payment.service';
import { BookingsService } from '../bookings/bookings.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { VerifyPaymentDto } from './dto/verify-payment.dto';

interface JwtRequest extends Request {
  user: { id: string };
}

@Controller('payments')
export class PaymentController {
  constructor(
    private readonly paymentService: PaymentService,
    private readonly bookingsService: BookingsService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post('create-order')
  async createOrder(@Body() dto: any) {
    if (dto.bookingType || dto.bookingData) {
      await this.bookingsService.validateAvailability(
        dto.bookingType,
        dto.bookingData,
      );
    }
    return this.paymentService.createOrder(dto.amount);
  }

  // POST /payments/verify
  // bookingType decides which booking flow runs after signature check
  @UseGuards(JwtAuthGuard)
  @Post('verify')
  async verify(@Req() req: JwtRequest, @Body() dto: VerifyPaymentDto) {
    this.paymentService.verifySignature(
      dto.razorpay_order_id,
      dto.razorpay_payment_id,
      dto.razorpay_signature,
    );

    switch (dto.bookingType) {
      case 'GROOMING':
        return this.bookingsService.createGroomingBooking(
          req.user.id,
          dto.bookingData as any,
        );

      case 'WALKING':
        return this.bookingsService.createWalkingBooking(
          req.user.id,
          dto.bookingData as any,
        );

      case 'SITTING':
        return this.bookingsService.createSittingBooking(
          req.user.id,
          dto.bookingData as any,
        );

      default:
        // BOARDING
        return this.bookingsService.createBooking(
          req.user.id,
          dto.bookingData as any,
        );
    }
  }
}
