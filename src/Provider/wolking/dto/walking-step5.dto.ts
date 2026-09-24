import { IsObject } from 'class-validator';

export class WalkingStep5Dto {
  @IsObject()
  scheduleData: any;
}
