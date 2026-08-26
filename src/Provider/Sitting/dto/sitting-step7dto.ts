import {
  IsArray,
  IsString,
} from 'class-validator';

export class SittingStep7Dto {
  @IsString()
  cancellationPolicy!: string;

  @IsArray()
  @IsString({ each: true })
  petRequirements!: string[];
}