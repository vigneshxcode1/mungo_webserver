import {
    Body,
    Controller,
    Param,
    Post,
    Get,
    Query
} from '@nestjs/common';

import { SittingService } from './sitting.service';
import { SittingStep1Dto } from './dto/sitting-step1.dto';
import { SittingStep2Dto } from './dto/sitting-step2.dto';
import { SittingStep3Dto } from './dto/sitting-step3.dto';
import { SittingStep4Dto } from './dto/sitting-step4.dto';
import { SittingStep5Dto } from './dto/sitting-step5.dto';
import { SittingStep6Dto } from './dto/sitting-step6.dto';
import { SittingStep8Dto } from './dto/sitting-step8.dto';
import { SittingStep7Dto } from './dto/sitting-step7dto';

@Controller('sitting')
export class SittingController {
    constructor(
        private readonly sittingService: SittingService,
    ) { }

    @Get('sitters/:id')
getSitterDetails(
  @Param('id') id: string,
) {
  return this.sittingService.getSitterDetails(id);
}

    @Post('step1/:providerId')
    saveStep1(
        @Param('providerId') providerId: string,
        @Body() dto: SittingStep1Dto,
    ) {
        return this.sittingService.saveStep1(
            providerId,
            dto,
        );
    }

@Post('step2/:providerId')
saveStep2(
  @Param('providerId') providerId: string,
  @Body() dto: SittingStep2Dto,
) {
  return this.sittingService.saveStep2(
    providerId,
    dto,
  );
}

@Post('step3/:providerId')
saveStep3(
  @Param('providerId') providerId: string,
  @Body() dto: SittingStep3Dto,
) {
  return this.sittingService.saveStep3(
    providerId,
    dto,
  );
}


@Post('step4/:providerId')
saveStep4(
  @Param('providerId') providerId: string,
  @Body() dto: SittingStep4Dto,
) {
  return this.sittingService.saveStep4(
    providerId,
    dto,
  );
}

@Post('step5/:providerId')
saveStep5(
  @Param('providerId') providerId: string,
  @Body() dto: SittingStep5Dto,
) {
  return this.sittingService.saveStep5(
    providerId,
    dto,
  );
}

@Post('step6/:providerId')
saveStep6(
  @Param('providerId') providerId: string,
  @Body() dto: SittingStep6Dto,
) {
  return this.sittingService.saveStep6(
    providerId,
    dto,
  );
}

@Post('step7/:providerId')
saveStep7(
  @Param('providerId') providerId: string,
  @Body() dto: SittingStep7Dto,
) {
  return this.sittingService.saveStep7(
    providerId,
    dto,
  );
}

@Post('step8/:providerId')
saveStep8(
  @Param('providerId') providerId: string,
  @Body() dto: SittingStep8Dto,
) {
  return this.sittingService.saveStep8(
    providerId,
    dto,
  );
}

@Get('review/:providerId')
getReview(
  @Param('providerId') providerId: string,
) {
  return this.sittingService.getReview(
    providerId,
  );
}

@Get('sitters/:id/booked-dates')
getSitterBookedDates(@Param('id') id: string) {
  return this.sittingService.getSitterBookedDates(id);
}

@Get('sitters/:id/time-slots')
getSitterTimeSlots(
  @Param('id') id: string,
  @Query('date') date: string,
  @Query('duration') duration: string,
) {
  return this.sittingService.getSitterTimeSlots(id, date, duration);
}

@Get('sitters')
getSitters(
  @Query('petType') petType?: string,
  @Query('stayType') stayType?: string,
  @Query('minPrice') minPrice?: string,
  @Query('maxPrice') maxPrice?: string,
  @Query('minRating') minRating?: string,
) {
  return this.sittingService.getSitters({
    petType,
    stayType,
    minPrice: minPrice ? parseFloat(minPrice) : undefined,
    maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
    minRating: minRating ? parseFloat(minRating) : undefined,
  });
}
}

