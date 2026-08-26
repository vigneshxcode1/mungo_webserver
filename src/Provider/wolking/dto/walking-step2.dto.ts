import {
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
} from 'class-validator';

export class WalkingStep2Dto {
  @IsOptional()
  skills?: string[];

  @IsString()
  petType!: string;

  @IsOptional()
  acceptedSizes?: string[];

  @IsOptional()
  @IsBoolean()
  aggressivePets?: boolean;

  @IsOptional()
  @IsBoolean()
  vaccinationRequired?: boolean;
}