// wolking.controller.ts

import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Patch,
} from '@nestjs/common';

import { WalkingStep1Dto } from './dto/walking-step1.dto';
import { WalkingService } from './wolking.service';
import { WalkingStep2Dto } from './dto/walking-step2.dto';
import { WalkingStep3Dto } from './dto/walking-step3.dto';
import { WalkingStep4Dto } from './dto/walking-step4.dto';
import { WalkingStep5Dto } from './dto/walking-step5.dto';
import { WalkingStep6Dto } from './dto/walking-step6.dto';
import { WalkingStep7Dto } from './dto/walking-step7.dto';

@Controller('walking')
export class WalkingController {
  constructor(
    private readonly walkingService: WalkingService,
  ) {}

  /**
   * Creates a BRAND NEW walking service draft for this provider.
   * Every call creates a new row — it never overwrites an existing
   * one. The response includes the new record's `id`, which the
   * client MUST hold onto and send back as `:walkingId` in steps 2-5.
   */
  @Post('step1/:providerId')
  async saveStep1(
    @Param('providerId') providerId: string,
    @Body() dto: WalkingStep1Dto,
  ) {
    return this.walkingService.saveStep1(providerId, dto);
  }

  @Patch(':providerId/:walkingId')
  async updateStep1(
    @Param('providerId') providerId: string,
    @Param('walkingId') walkingId: string,
    @Body() dto: WalkingStep1Dto,
  ) {
    return this.walkingService.updateStep1(providerId, walkingId, dto);
  }

  /** All walking services belonging to this provider (newest first). */
  @Get(':providerId')
  async getWalkingList(
    @Param('providerId') providerId: string,
  ) {
    return this.walkingService.getWalkingList(providerId);
  }

  /** One specific walking service draft — used to resume editing it. */
  @Get(':providerId/:walkingId')
  async getWalkingById(
    @Param('providerId') providerId: string,
    @Param('walkingId') walkingId: string,
  ) {
    return this.walkingService.getWalkingById(providerId, walkingId);
  }

  @Post('step2/:providerId/:walkingId')
  saveStep2(
    @Param('providerId') providerId: string,
    @Param('walkingId') walkingId: string,
    @Body() dto: WalkingStep2Dto,
  ) {
    return this.walkingService.saveStep2(providerId, walkingId, dto);
  }

  @Post('step3/:providerId/:walkingId')
  saveStep3(
    @Param('providerId') providerId: string,
    @Param('walkingId') walkingId: string,
    @Body() dto: WalkingStep3Dto,
  ) {
    return this.walkingService.saveStep3(providerId, walkingId, dto);
  }

  @Post('step4/:providerId/:walkingId')
  saveStep4(
    @Param('providerId') providerId: string,
    @Param('walkingId') walkingId: string,
    @Body() dto: WalkingStep4Dto,
  ) {
    return this.walkingService.saveStep4(providerId, walkingId, dto);
  }

  @Post('step5/:providerId/:walkingId')
  saveStep5(
    @Param('providerId') providerId: string,
    @Param('walkingId') walkingId: string,
    @Body() dto: WalkingStep5Dto,
  ) {
    return this.walkingService.saveStep5(providerId, walkingId, dto);
  }

  @Post('step6/:providerId/:walkingId')
saveStep6(
  @Param('providerId') providerId: string,
  @Param('walkingId') walkingId: string,
  @Body() dto: WalkingStep6Dto,
) {
  return this.walkingService.saveStep6(
    providerId,
    walkingId,
    dto,
  );
}

@Post('step7/:providerId/:walkingId')
saveStep7(
  @Param('providerId') providerId: string,
  @Param('walkingId') walkingId: string,
  @Body() dto: WalkingStep7Dto,
) {
  return this.walkingService.saveStep7(
    providerId,
    walkingId,
    dto,
  );
}
}