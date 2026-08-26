import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
} from 'class-validator';

export class BoardingStep5Dto {
  @IsString()
  openTime!: string;

  @IsString()
  closingTime!: string;

  @IsInt()
  durationPerSlot!: number;

  @IsInt()
  maxBookings!: number;

  @IsInt()
  bufferTime!: number;

  @IsBoolean()
  breakEnabled!: boolean;

  @IsOptional()
  @IsString()
  breakStart?: string;

  @IsOptional()
  @IsString()
  breakEnd?: string;
}