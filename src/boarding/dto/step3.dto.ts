// src/boarding/dto/step3.dto.ts
import { IsBoolean, IsInt, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class BoardingStep3Dto {
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  pricePerNight!: number;

  @IsNumber()
  @Min(0)
  @Type(() => Number)
  extraPetPrice!: number;

  // Long Stay Discount
  @IsBoolean()
  longStayDiscount!: boolean;

  @IsInt()
  @Min(0)
  @Type(() => Number)
  discountPercentage!: number;

  // Holiday / Peak Pricing
  @IsBoolean()
  holidayPricing!: boolean;

  @IsBoolean()
  holidayPeakPricing!: boolean;

  @IsInt()
  @Min(0)
  @Type(() => Number)
  peakPricingIncrease!: number;
}
