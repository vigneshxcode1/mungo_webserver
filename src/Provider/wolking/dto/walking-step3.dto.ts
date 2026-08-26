import {
  IsArray,
  IsString,
} from 'class-validator';

export class WalkingStep3Dto {
  @IsArray()
  @IsString({ each: true })
  durationOptions!: string[];
}