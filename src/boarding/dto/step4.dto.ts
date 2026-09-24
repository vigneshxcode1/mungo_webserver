import { IsBoolean } from 'class-validator';

export class BoardingStep4Dto {
  @IsBoolean()
  mondayMorning!: boolean;

  @IsBoolean()
  mondayAfternoon!: boolean;

  @IsBoolean()
  mondayEvening!: boolean;

  @IsBoolean()
  tuesdayMorning!: boolean;

  @IsBoolean()
  tuesdayAfternoon!: boolean;

  @IsBoolean()
  tuesdayEvening!: boolean;

  @IsBoolean()
  wednesdayMorning!: boolean;

  @IsBoolean()
  wednesdayAfternoon!: boolean;

  @IsBoolean()
  wednesdayEvening!: boolean;

  @IsBoolean()
  thursdayMorning!: boolean;

  @IsBoolean()
  thursdayAfternoon!: boolean;

  @IsBoolean()
  thursdayEvening!: boolean;

  @IsBoolean()
  fridayMorning!: boolean;

  @IsBoolean()
  fridayAfternoon!: boolean;

  @IsBoolean()
  fridayEvening!: boolean;

  @IsBoolean()
  saturdayMorning!: boolean;

  @IsBoolean()
  saturdayAfternoon!: boolean;

  @IsBoolean()
  saturdayEvening!: boolean;

  @IsBoolean()
  sundayMorning!: boolean;

  @IsBoolean()
  sundayAfternoon!: boolean;

  @IsBoolean()
  sundayEvening!: boolean;
}
