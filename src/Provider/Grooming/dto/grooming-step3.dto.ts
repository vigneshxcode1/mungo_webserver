import {
  IsArray,
  IsBoolean,
  IsNumber,
  IsString,
} from 'class-validator';

export class GroomingStep3Dto {
  @IsString()
  packageName!: string;

  @IsArray()
  includedServices!: string[];

  @IsNumber()
  durationMinutes!: number;

  @IsNumber()
  basePrice!: number;

  @IsBoolean()
  startingFrom!: boolean;
}