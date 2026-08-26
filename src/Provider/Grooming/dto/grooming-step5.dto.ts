import {
  IsBoolean,
  IsString,
} from 'class-validator';

export class GroomingStep5Dto {
  @IsString()
  workingDay!: string;

  @IsBoolean()
  morningEnabled!: boolean;

  @IsBoolean()
  afternoonEnabled!: boolean;

  @IsBoolean()
  eveningEnabled!: boolean;
}