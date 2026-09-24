// dto/create-pet-profile.dto.ts
import {
  IsEnum,
  IsString,
  IsOptional,
  IsDateString,
  IsNumber,
  IsBoolean,
  MinLength,
  MaxLength,
  Min,
  Max,
  IsEmail,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PetType } from './select-pet.dto';

export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
}

export class CreatePetProfileDto {
  @IsEnum(PetType)
  petType!: PetType;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  breed!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(50)
  petName!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(100)
  parentName!: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsEnum(Gender)
  gender!: Gender;

  @IsNumber()
  @Min(0)
  @Max(50)
  @Type(() => Number)
  age!: number;

  @IsOptional()
  @IsDateString()
  birthday?: string;

  @IsOptional()
  @IsDateString()
  adoptionDate?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;
}
