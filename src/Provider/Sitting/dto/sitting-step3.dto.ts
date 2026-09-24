import { IsString } from 'class-validator';

export class SittingStep3Dto {
  @IsString()
  stayType!: string;
}
