import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Request as Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BookingsService } from './bookings.service';
import { ValidatePromoDto } from './dto/validate-promo.dto';
import { CreateBookingDto } from './dto/reate-booking.dto';
import { CreateGroomingBookingDto } from './dto/create-grooming-booking.dto';
import { CreateWalkingBookingDto } from './dto/create-walking-booking.dto';
import { CreateSittingBookingDto } from './dto/create-sitting-booking.dto';

interface AuthRequest extends Request {
  user: { id: string; email?: string };
}

@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  // POST /bookings/validate-promo
  @UseGuards(JwtAuthGuard)
  @Post('validate-promo')
  validatePromo(@Body() dto: ValidatePromoDto) {
    return this.bookingsService.validatePromo(dto);
  }

  // POST /bookings/validate-availability
  @UseGuards(JwtAuthGuard)
  @Post('validate-availability')
  validateAvailability(
    @Body() body: { bookingType: string; bookingData: any },
  ) {
    return this.bookingsService.validateAvailability(
      body.bookingType,
      body.bookingData,
    );
  }

  // POST /bookings/create  (BOARDING)
  @UseGuards(JwtAuthGuard)
  @Post('create')
  createBooking(@Req() req: AuthRequest, @Body() dto: CreateBookingDto) {
    return this.bookingsService.createBooking(req.user.id, dto);
  }

  // POST /bookings/grooming/create  (GROOMING)
  @UseGuards(JwtAuthGuard)
  @Post('grooming/create')
  createGroomingBooking(
    @Req() req: AuthRequest,
    @Body() dto: CreateGroomingBookingDto,
  ) {
    return this.bookingsService.createGroomingBooking(req.user.id, dto);
  }

  // POST /bookings/walking/create (WALKING)
  @UseGuards(JwtAuthGuard)
  @Post('walking/create')
  createWalkingBooking(
    @Req() req: AuthRequest,
    @Body() dto: CreateWalkingBookingDto,
  ) {
    return this.bookingsService.createWalkingBooking(req.user.id, dto);
  }

  // POST /bookings/sitting/create (SITTING)
  @UseGuards(JwtAuthGuard)
  @Post('sitting/create')
  createSittingBooking(
    @Req() req: AuthRequest,
    @Body() dto: CreateSittingBookingDto,
  ) {
    return this.bookingsService.createSittingBooking(req.user.id, dto);
  }

  // GET /bookings/grooming/:id/booked-slots?date=2024-10-13
  @Get('grooming/:id/booked-slots')
  getGroomingBookedSlots(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('date') date: string,
  ) {
    return this.bookingsService.getGroomingBookedSlots(id, date);
  }

  // GET /bookings/my  ← must be declared BEFORE :id to avoid UUID parse clash
  @UseGuards(JwtAuthGuard)
  @Get('my')
  getMyBookings(@Req() req: AuthRequest) {
    return this.bookingsService.getMyBookings(req.user.id);
  }

  // GET /bookings/:id/booked-dates  ← specific sub-route before plain :id
  @Get(':id/booked-dates')
  getBookedDates(@Param('id', ParseUUIDPipe) id: string) {
    return this.bookingsService.getBookedDates(id);
  }

  // GET /bookings/:id
  @UseGuards(JwtAuthGuard)
  @Get(':id')
  getBookingById(
    @Req() req: AuthRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.bookingsService.getBookingById(req.user.id, id);
  }

  // PATCH /bookings/:id/cancel
  @UseGuards(JwtAuthGuard)
  @Patch(':id/cancel')
  cancelBooking(
    @Req() req: AuthRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.bookingsService.cancelBooking(req.user.id, id);
  }

  // GET /bookings/provider/my — all bookings for provider's listings
  @UseGuards(JwtAuthGuard)
  @Get('provider/my')
  getProviderBookings(@Req() req: AuthRequest) {
    return this.bookingsService.getProviderBookings(req.user.id);
  }

  // GET /bookings/provider/reviews — all reviews for provider's listings
  @UseGuards(JwtAuthGuard)
  @Get('provider/reviews')
  getProviderReviews(@Req() req: AuthRequest) {
    return this.bookingsService.getProviderReviews(req.user.id);
  }

  // GET /bookings/provider/earnings — provider financial summary and history
  @UseGuards(JwtAuthGuard)
  @Get('provider/earnings')
  getProviderEarnings(@Req() req: AuthRequest) {
    return this.bookingsService.getProviderEarnings(req.user.id);
  }

  // PATCH /bookings/:id/start-service
  @UseGuards(JwtAuthGuard)
  @Patch(':id/start-service')
  startService(
    @Req() req: AuthRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body('otp') otp: string,
  ) {
    return this.bookingsService.startService(req.user.id, id, otp);
  }

  // PATCH /bookings/:id/complete-service
  @UseGuards(JwtAuthGuard)
  @Patch(':id/complete-service')
  completeService(
    @Req() req: AuthRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.bookingsService.completeService(req.user.id, id);
  }

  // PATCH /bookings/:id/review
  @UseGuards(JwtAuthGuard)
  @Patch(':id/review')
  submitReview(
    @Req() req: AuthRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body('rating') rating: number,
    @Body('reviewComment') reviewComment: string,
    @Body('reviewTags') reviewTags: string[],
  ) {
    return this.bookingsService.submitReview(
      req.user.id,
      id,
      rating,
      reviewComment,
      reviewTags,
    );
  }
}
