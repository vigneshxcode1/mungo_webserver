// dto/grooming-step8.dto.ts

import { IsArray } from 'class-validator';

export class GroomingStep8Dto {
  @IsArray()
  galleryImages!: string[];
}
