import {
    Body,
    Controller,
    Param,
    Post,
    Patch,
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

    @Patch(':id')
    updateStep1(
        @Param('id') id: string,
        @Body() dto: SittingStep1Dto,
    ) {
        return this.sittingService.updateStep1(id, dto);
    }

@Patch(':id/step2')
saveStep2(
  @Param('id') id: string,
  @Body() dto: SittingStep2Dto,
) {
  return this.sittingService.saveStep2(
    id,
    dto,
  );
}

@Patch(':id/step3')
saveStep3(
  @Param('id') id: string,
  @Body() dto: SittingStep3Dto,
) {
  return this.sittingService.saveStep3(
    id,
    dto,
  );
}


@Patch(':id/step4')
saveStep4(
  @Param('id') id: string,
  @Body() dto: SittingStep4Dto,
) {
  return this.sittingService.saveStep4(
    id,
    dto,
  );
}

@Patch(':id/step5')
saveStep5(
  @Param('id') id: string,
  @Body() dto: SittingStep5Dto,
) {
  return this.sittingService.saveStep5(
    id,
    dto,
  );
}

@Patch(':id/step6')
saveStep6(
  @Param('id') id: string,
  @Body() dto: SittingStep6Dto,
) {
  return this.sittingService.saveStep6(
    id,
    dto,
  );
}

@Patch(':id/step7')
saveStep7(
  @Param('id') id: string,
  @Body() dto: SittingStep7Dto,
) {
  return this.sittingService.saveStep7(
    id,
    dto,
  );
}

@Patch(':id/step8')
saveStep8(
  @Param('id') id: string,
  @Body() dto: SittingStep8Dto,
) {
  return this.sittingService.saveStep8(
    id,
    dto,
  );
}

@Get(':id/review')
getReview(
  @Param('id') id: string,
) {
  return this.sittingService.getReview(
    id,
  );
}

@Post(':id/publish')
publish(
  @Param('id') id: string,
) {
  return this.sittingService.publish(
    id,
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

