// src/boarding/dto/step1.dto.ts
import {
  IsString,
  IsOptional,
  IsInt,
  Min,
  IsNotEmpty,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export class BoardingStep1Dto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  headline!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  title!: string;

  @IsString()
  @IsOptional()
  @MaxLength(2000)
  description!: string;

  @IsInt()
  @Min(0)
  @Type(() => Number)
  yearsExperience!: number;
}
