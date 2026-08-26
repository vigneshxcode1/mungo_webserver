import {
  IsArray,
  IsIn,
  IsOptional,
  IsString,
} from 'class-validator';

export class WalkingStep6Dto {
  @IsString()
  @IsIn(['flexible', 'moderate', 'strict'])
  cancellationPolicy!: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  petRequirements?: string[];
}