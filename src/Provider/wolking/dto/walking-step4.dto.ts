import {
  IsBoolean,
  IsNumber,
  IsOptional,
} from 'class-validator';

export class WalkingStep4Dto {
  @IsNumber()
  pricePerWalk!: number;

  @IsOptional()
  @IsNumber()
  additionalPetPrice?: number;

  @IsOptional()
  @IsBoolean()
  peakHoursEnabled?: boolean;

  @IsOptional()
  @IsNumber()
  peakHoursIncrease?: number;
}