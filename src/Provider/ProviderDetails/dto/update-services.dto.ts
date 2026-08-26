import {
  IsArray,
  ArrayMinSize,
  IsString,
} from 'class-validator';

export class UpdateServicesDto {
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  services!: string[];
}