import {
  IsArray,
  IsString,
} from 'class-validator';

export class GroomingStep7Dto {
  @IsString()
  cancellationPolicy!: string;

  @IsArray()
  petRequirements!: string[];
}