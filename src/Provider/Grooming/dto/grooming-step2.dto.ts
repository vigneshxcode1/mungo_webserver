import {
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
} from 'class-validator';

export class GroomingStep2Dto {
  @IsArray()
  skills: string[] = [];

  @IsString()
  petType: string = '';

  @IsArray()
  acceptedSizes: string[] = [];

  @IsBoolean()
  aggressivePets: boolean = false;

  @IsBoolean()
  vaccinationRequired: boolean = false;
}