import { IsString, IsNotEmpty, IsNumber } from 'class-validator';

export class WalkingStep1Dto {
  @IsString()
  @IsNotEmpty()
  serviceTitle!: string;

  @IsString()
  @IsNotEmpty()
  description!: string;

  @IsNumber()
  yearsOfExperience!: number;
}
