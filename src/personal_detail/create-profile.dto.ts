import { IsString, IsOptional } from 'class-validator';

export class CreateProfileDto {
  @IsString()
  userId!: string;

  @IsString()
  fullName!: string;

  @IsString()
  businessType!: string;

  @IsOptional()
  email?: string;

  @IsOptional()
  address?: string;

  @IsString()
  city!: string;
}