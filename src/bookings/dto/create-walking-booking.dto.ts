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

export class CreateWalkingBookingDto {
  @IsString()
  @IsNotEmpty()
  walkingId!: string;

  @IsArray()
  @IsString({ each: true })
  petIds!: string[];

  @IsDateString()
  walkDate!: string;

  @IsString()
  @IsNotEmpty()
  walkTime!: string;

  @IsNumber()
  @Min(1)
  walkDuration!: number;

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
