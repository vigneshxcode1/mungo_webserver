import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class SittingStep6Dto {
  @IsString()
  workingDay!: string;

  @IsString()
  startTime!: string;

  @IsString()
  endTime!: string;

  @IsInt()
  @Min(1)
  slotDurationMinutes!: number;

  @IsInt()
  @Min(1)
  slotCount!: number;

  @IsInt()
  @Min(0)
  bufferMinutes!: number;

  @IsBoolean()
  breakEnabled!: boolean;

  @IsOptional()
  @IsString()
  breakStart?: string;

  @IsOptional()
  @IsString()
  breakEnd?: string;
}