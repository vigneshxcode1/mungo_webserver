import {
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
} from 'class-validator';

export class SittingStep2Dto {
  @IsArray()
  @IsString({ each: true })
  skills!: string[];

  @IsString()
  petType!: string;

  @IsArray()
  @IsString({ each: true })
  acceptedSizes!: string[];

  @IsBoolean()
  aggressivePets!: boolean;

  @IsBoolean()
  vaccinationRequired!: boolean;
}