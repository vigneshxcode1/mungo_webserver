import {
  IsBoolean,
  IsInt,
  IsNumber,
  IsOptional,
  Min,
} from 'class-validator';

export class SittingStep4Dto {
  @IsNumber()
  @Min(0)
  basePrice!: number;

  @IsNumber()
  @Min(0)
  extraPetPrice!: number;

  @IsBoolean()
  holidayPricing!: boolean;

  @IsOptional()
  @IsInt()
  @Min(0)
  peakIncrease?: number;
}