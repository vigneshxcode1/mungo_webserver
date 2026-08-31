
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export enum BusinessType {
  INDIVIDUAL = 'INDIVIDUAL',
  BUSINESS = 'BUSINESS',
}

export class CreateProviderDto {
  @IsString()
  @IsNotEmpty()
  fullName!: string;

  @IsEnum(BusinessType)
  @IsOptional()
  businessType?: BusinessType;

  @IsString()
  @IsNotEmpty()
  @IsOptional()
  mobileNumber?: string;

  @IsEmail()
  @IsOptional()  // email is String? in schema so make it optional
  email?: string;

  @IsString()
  @IsOptional()
  addressLine?: string;

  @IsString()
  @IsOptional()
  city?: string;


  
}