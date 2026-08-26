import {
  IsBoolean,
  IsInt,
  IsString,
} from 'class-validator';

export class GroomingStep6Dto {
  @IsString()
  openTime!: string;

  @IsString()
  closeTime!: string;

  @IsInt()
  slotDuration!: number;

  @IsInt()
  maxBookings!: number;

  @IsInt()
  bufferTime!: number;

  @IsBoolean()
  breakEnabled!: boolean;

  @IsString()
  breakStartTime!: string;

  @IsString()
  breakEndTime!: string;
}