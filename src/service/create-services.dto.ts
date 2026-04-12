import { IsArray, IsString } from 'class-validator';

export class CreateServicesDto {
  @IsString()
  userId!: string;

  @IsArray()
  services!: string[];
}