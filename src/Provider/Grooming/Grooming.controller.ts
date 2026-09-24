import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Patch,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { GroomingService } from './Grooming.service';
import { GroomingStep1Dto } from './dto/grooming-step1.dto';
import { GroomingStep2Dto } from './dto/grooming-step2.dto';
import { GroomingStep3Dto } from './dto/grooming-step3.dto';
import { GroomingStep4Dto } from './dto/grooming-step4.dto';
import { GroomingStep5Dto } from './dto/grooming-step5.dto';
import { GroomingStep6Dto } from './dto/grooming-step6.dto';
import { GroomingStep7Dto } from './dto/grooming-step7.dto';
import { GroomingStep8Dto } from './dto/grooming-step8.dto';

interface AuthRequest extends Request {
  user: { userId: string };
}

// Every step 2–8 body includes groomingId alongside the step-specific fields
type WithGroomingId<T> = T & { groomingId: string };

@Controller('grooming')
export class GroomingController {
  constructor(private readonly groomingService: GroomingService) {}

  // ── PUBLIC ────────────────────────────────────────────────────────────────

  @Get('providers')
  @HttpCode(HttpStatus.OK)
  getProviders(
    @Query('search') search?: string,
    @Query('filter') filter?: string,
  ) {
    return this.groomingService.getProviders({ search, filter });
  }

  // ── PROVIDER: VIEW OWN SERVICES ───────────────────────────────────────────

  @UseGuards(JwtAuthGuard)
  @Get('my-services')
  getMyServices(@Req() req: AuthRequest) {
    return this.groomingService.getMyGroomingServices(req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('my-services/:groomingId')
  getGroomingDetail(
    @Req() req: AuthRequest,
    @Param('groomingId') groomingId: string,
  ) {
    return this.groomingService.getGroomingDetail(req.user.userId, groomingId);
  }

  // ── STEP 1: creates new record, returns groomingId ────────────────────────

  @UseGuards(JwtAuthGuard)
  @Post('step1')
  saveStep1(@Req() req: AuthRequest, @Body() dto: GroomingStep1Dto) {
    return this.groomingService.saveStep1(req.user.userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  updateStep1(
    @Req() req: AuthRequest,
    @Param('id') id: string,
    @Body() dto: GroomingStep1Dto,
  ) {
    return this.groomingService.updateStep1(req.user.userId, id, dto);
  }

  // ── STEPS 2–8: require groomingId in the request body ────────────────────

  @UseGuards(JwtAuthGuard)
  @Post('step2')
  saveStep2(
    @Req() req: AuthRequest,
    @Body() body: WithGroomingId<GroomingStep2Dto>,
  ) {
    const { groomingId, ...dto } = body;
    return this.groomingService.saveStep2(req.user.userId, groomingId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('step3')
  saveStep3(
    @Req() req: AuthRequest,
    @Body() body: WithGroomingId<GroomingStep3Dto>,
  ) {
    const { groomingId, ...dto } = body;
    return this.groomingService.saveStep3(req.user.userId, groomingId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('step4')
  saveStep4(
    @Req() req: AuthRequest,
    @Body() body: WithGroomingId<GroomingStep4Dto>,
  ) {
    const { groomingId, ...dto } = body;
    return this.groomingService.saveStep4(req.user.userId, groomingId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('step5')
  saveStep5(
    @Req() req: AuthRequest,
    @Body() body: WithGroomingId<GroomingStep5Dto>,
  ) {
    const { groomingId, ...dto } = body;
    return this.groomingService.saveStep5(req.user.userId, groomingId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('step6')
  saveStep6(
    @Req() req: AuthRequest,
    @Body() body: WithGroomingId<GroomingStep6Dto>,
  ) {
    console.log('STEP6 BODY =>', body);

    const { groomingId, ...dto } = body;

    console.log('STEP6 GROOMING ID =>', groomingId);

    return this.groomingService.saveStep6(req.user.userId, groomingId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('step7')
  saveStep7(
    @Req() req: AuthRequest,
    @Body() body: WithGroomingId<GroomingStep7Dto>,
  ) {
    const { groomingId, ...dto } = body;
    return this.groomingService.saveStep7(req.user.userId, groomingId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('step8')
  saveStep8(
    @Req() req: AuthRequest,
    @Body() body: WithGroomingId<GroomingStep8Dto>,
  ) {
    const { groomingId, ...dto } = body;
    return this.groomingService.saveStep8(req.user.userId, groomingId, dto);
  }

  // ── DELETE ────────────────────────────────────────────────────────────────

  @UseGuards(JwtAuthGuard)
  @Delete(':groomingId')
  deleteService(
    @Req() req: AuthRequest,
    @Param('groomingId') groomingId: string,
  ) {
    return this.groomingService.deleteGroomingService(
      req.user.userId,
      groomingId,
    );
  }
}
