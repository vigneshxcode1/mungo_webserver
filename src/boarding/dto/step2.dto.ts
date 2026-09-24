// src/boarding/dto/step2.dto.ts
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class BoardingStep2Dto {
  @IsArray()
  @IsString({ each: true })
  skills!: string[];

  @IsArray()
  @IsString({ each: true })
  petTypes!: string[];

  @IsArray()
  @IsString({ each: true })
  acceptedSizes!: string[];

  @IsBoolean()
  acceptsAggressivePets!: boolean;

  @IsBoolean()
  vaccinationsRequired!: boolean;

  @IsInt()
  @Min(0)
  @Max(20)
  walksPerDay!: number;

  @IsInt()
  @Min(0)
  @Max(20)
  pottyBreaksPerDay!: number;

  @IsInt()
  @Min(1)
  @Max(100)
  maxPetsPerDay!: number;

  @IsBoolean()
  supervision!: boolean;

  @IsIn(['House', 'Apartment', 'Farm / Acreage'])
  homeType!: string;

  @IsIn(['Fenced yard', 'Unfenced yard', 'No outdoor area'])
  outdoorArea!: string;

  // Optional — defaults to [] in the service if omitted
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  safetyItems?: string[];
}
