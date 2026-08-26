import {
  IsArray,
  IsString,
} from 'class-validator';

export class SittingStep8Dto {
  @IsArray()
  @IsString({ each: true })
  galleryImages!: string[];
}