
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
  businessType!: BusinessType;

  @IsString()
  @IsNotEmpty()
  mobileNumber!: string;

  @IsEmail()
  @IsOptional()  // email is String? in schema so make it optional
  email?: string;

  @IsString()
  @IsNotEmpty()
  addressLine!: string;

  @IsString()
  @IsNotEmpty()
  city!: string;


  
}