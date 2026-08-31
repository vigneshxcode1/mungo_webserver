// src/boarding/boarding.controller.ts

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Request as Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';

import { BoardingService } from './boarding.service';
import { BoardingStep1Dto } from './dto/step1.dto';
import { BoardingStep2Dto } from './dto/step2.dto';
import { BoardingStep3Dto } from './dto/step3.dto';
import { BoardingStep4Dto } from './dto/step4.dto';
import { BoardingStep5Dto } from './dto/step5.dto';
import { BoardingStep6Dto } from './dto/step6.dto';
import { BoardingStep7Dto } from './dto/step7.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

interface AuthRequest extends Request {
  user: {
    id: string;
    email?: string;
    role?: string;
  };
}

@Controller('boarding')
export class BoardingController {
  constructor(private readonly boardingService: BoardingService) {}

  // ───────────────────────────────────────────────────────────────────────
  // PUBLIC — no auth required. Declared first so it isn't ever swallowed
  // by a parameterized route like ':id'.
  // ───────────────────────────────────────────────────────────────────────
  // GET /boarding/all
  @Get('all')
  getAllBoarding() {
    return this.boardingService.getAllBoarding();
  }

  // ───────────────────────────────────────────────────────────────────────
  // "MY BOARDINGS" — everything below requires auth.
  // ───────────────────────────────────────────────────────────────────────

  // GET /boarding/me  -> list every boarding record I own (drafts + active)
  @UseGuards(JwtAuthGuard)
  @Get('me')
  getAllMyBoardings(@Req() req: AuthRequest) {
    return this.boardingService.getAllMyBoardings(req.user.id);
  }

  // GET /boarding/me/:id -> fetch ONE of my boarding records
  @UseGuards(JwtAuthGuard)
  @Get('me/:id')
  getMyBoardingById(
    @Req() req: AuthRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.boardingService.getMyBoardingById(req.user.id, id);
  }

  // ───────────────────────────────────────────────────────────────────────
  // STEP 1 — always creates a brand-new listing and returns its id.
  // ───────────────────────────────────────────────────────────────────────
  // POST /boarding/step1
  @UseGuards(JwtAuthGuard)
  @Post('step1')
  saveStep1(@Req() req: AuthRequest, @Body() dto: BoardingStep1Dto) {
    return this.boardingService.saveStep1(req.user.id, dto);
  }

  // PATCH /boarding/:id/step1 (For editing step 1)
  @UseGuards(JwtAuthGuard)
  @Patch(':id/step1')
  updateStep1(
    @Req() req: AuthRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: BoardingStep1Dto,
  ) {
    // We can reuse the draft update or a new method. Since step 1 fields are simple,
    // we can use updateDraft under the hood, or add updateStep1 to boardingService.
    return this.boardingService.updateDraft(req.user.id, id, dto);
  }

  // ───────────────────────────────────────────────────────────────────────
  // STEPS 2–7 — all act on ONE specific listing, identified by :id
  // (the boardingId returned from Step 1).
  // ───────────────────────────────────────────────────────────────────────

  // PATCH /boarding/:id/step2
  @UseGuards(JwtAuthGuard)
  @Patch(':id/step2')
  saveStep2(
    @Req() req: AuthRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: BoardingStep2Dto,
  ) {
    return this.boardingService.saveStep2(req.user.id, id, dto);
  }

  // PATCH /boarding/:id/step3
  @UseGuards(JwtAuthGuard)
  @Patch(':id/step3')
  saveStep3(
    @Req() req: AuthRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: BoardingStep3Dto,
  ) {
    return this.boardingService.saveStep3(req.user.id, id, dto);
  }

  // PATCH /boarding/:id/step4
  @UseGuards(JwtAuthGuard)
  @Patch(':id/step4')
  saveStep4(
    @Req() req: AuthRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: BoardingStep4Dto,
  ) {
    return this.boardingService.saveStep4(req.user.id, id, dto);
  }

  // PATCH /boarding/:id/step5
  @UseGuards(JwtAuthGuard)
  @Patch(':id/step5')
  saveStep5(
    @Req() req: AuthRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: BoardingStep5Dto,
  ) {
    return this.boardingService.saveStep5(req.user.id, id, dto);
  }

  // PATCH /boarding/:id/step6
  @UseGuards(JwtAuthGuard)
  @Patch(':id/step6')
  saveStep6(
    @Req() req: AuthRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: BoardingStep6Dto,
  ) {
    return this.boardingService.saveStep6(req.user.id, id, dto);
  }

  // PATCH /boarding/:id/step7
  @UseGuards(JwtAuthGuard)
  @Patch(':id/step7')
  saveStep7(
    @Req() req: AuthRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: BoardingStep7Dto,
  ) {
    return this.boardingService.saveStep7(req.user.id, id, dto);
  }

  // ───────────────────────────────────────────────────────────────────────
  // DRAFTS
  // ───────────────────────────────────────────────────────────────────────

  // POST /boarding/draft -> create a brand-new draft from partial data
  @UseGuards(JwtAuthGuard)
  @Post('draft')
  createDraft(@Req() req: AuthRequest, @Body() body: Record<string, any>) {
    return this.boardingService.createDraft(req.user.id, body);
  }

  // PATCH /boarding/:id/draft -> update an EXISTING draft
  @UseGuards(JwtAuthGuard)
  @Patch(':id/draft')
  updateDraft(
    @Req() req: AuthRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: Record<string, any>,
  ) {
    return this.boardingService.updateDraft(req.user.id, id, body);
  }

  // ───────────────────────────────────────────────────────────────────────
  // PUBLISH / DELETE — both act on ONE specific listing
  // ───────────────────────────────────────────────────────────────────────

  // POST /boarding/:id/publish
  @UseGuards(JwtAuthGuard)
  @Post(':id/publish')
  publish(@Req() req: AuthRequest, @Param('id', ParseUUIDPipe) id: string) {
     console.log("PUBLISH ID =>", id);
    return this.boardingService.publish(req.user.id, id);
  }

  // PATCH /boarding/:id/toggle-status  → pause ↔ resume
  @UseGuards(JwtAuthGuard)
  @Patch(':id/toggle-status')
  toggleStatus(
    @Req() req: AuthRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.boardingService.toggleStatus(req.user.id, id);
  }

  // DELETE /boarding/:id
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Req() req: AuthRequest, @Param('id', ParseUUIDPipe) id: string) {
    return this.boardingService.remove(req.user.id, id);
  }
}