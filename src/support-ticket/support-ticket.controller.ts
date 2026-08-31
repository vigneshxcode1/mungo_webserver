import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SupportTicketService } from './support-ticket.service';

@Controller('support-tickets')
export class SupportTicketController {
  constructor(
    private readonly ticketService: SupportTicketService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getTickets(
    @Req() req: Request & { user: any },
  ) {
    return this.ticketService.getTickets(req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async createTicket(
    @Req() req: Request & { user: any },
    @Body() body: { subject: string; description: string },
  ) {
    return this.ticketService.createTicket(
      req.user.userId,
      body.subject,
      body.description,
    );
  }
}
