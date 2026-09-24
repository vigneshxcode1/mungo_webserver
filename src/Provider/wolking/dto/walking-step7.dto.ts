// walking-step7.dto.ts

import { IsArray, IsString } from 'class-validator';

export class WalkingStep7Dto {
  @IsArray()
  @IsString({ each: true })
  galleryImages!: string[];
}
