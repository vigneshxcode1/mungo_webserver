import {
  IsBoolean,
  IsString,
} from 'class-validator';

export class SittingStep5Dto {
  @IsString()
  workingDay!: string;

  @IsBoolean()
  morning!: boolean;

  @IsBoolean()
  afternoon!: boolean;

  @IsBoolean()
  evening!: boolean;
}