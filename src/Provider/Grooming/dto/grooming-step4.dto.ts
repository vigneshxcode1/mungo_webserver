import { IsString } from 'class-validator';

export class GroomingStep4Dto {
  @IsString()
  serviceAddress!: string;
}
