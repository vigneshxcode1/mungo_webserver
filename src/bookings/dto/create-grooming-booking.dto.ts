// grooming booking.dto.ts

import {
  IsArray,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { PaymentMethod } from '@prisma/client';

export class SelectedServiceDto {
  name!: string;
  price!: number;
}

export class CreateGroomingBookingDto {
  @IsString()
  @IsNotEmpty()
  groomingId!: string;

  @IsArray()
  @IsString({ each: true })
  petIds!: string[];

  @IsDateString()
  appointmentDate!: string;

  @IsString()
  @IsNotEmpty()
  appointmentTime!: string;

  @IsNumber()
  @Min(1)
  durationMinutes!: number;

  @IsArray()
  selectedServices!: SelectedServiceDto[];

  @IsNumber()
  @Min(0)
  subtotal!: number;

  @IsNumber()
  @Min(0)
  serviceFee!: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  discount?: number;

  @IsNumber()
  @Min(0)
  total!: number;

  @IsEnum(PaymentMethod)
  paymentMethod!: PaymentMethod;

  @IsOptional()
  @IsString()
  promoCode?: string;
}
