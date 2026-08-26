import {
  IsBoolean,
  IsOptional,
  IsString,
} from 'class-validator';

export class BoardingStep6Dto {
  @IsString()
  cancellationPolicy!: string;

  @IsBoolean()
  vaccinationsUpToDate!: boolean;

  @IsBoolean()
  spayedNeutered!: boolean;

  @IsBoolean()
  goodWithOtherPets!: boolean;

  @IsBoolean()
  houseTrained!: boolean;

  @IsBoolean()
  nonAggressive!: boolean;

  @IsBoolean()
  puppiesWelcome!: boolean;

  @IsOptional()
  @IsString()
  preferredVet?: string;

  @IsOptional()
  @IsString()
  emergencyPlan?: string;
}