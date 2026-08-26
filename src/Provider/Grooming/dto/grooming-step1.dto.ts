// grooming-step1.dto.ts

import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
} from 'class-validator';

import { Type } from 'class-transformer';

export class GroomingStep1Dto {
  @IsString()
  @IsNotEmpty()
  serviceHeadline!: string;

  @IsString()
  @IsNotEmpty()
  serviceTitle!: string;

  @IsString()
  @IsOptional()
  description?: string;

  @Type(() => Number)
  @IsNumber()
  yearsOfExperience!: number;
}