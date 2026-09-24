import { IsArray, IsOptional, IsString } from 'class-validator';

export class BoardingStep7Dto {
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  galleryImages?: string[];
}
