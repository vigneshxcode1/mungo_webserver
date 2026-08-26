import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Request as Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ChatService } from './chat.service';
import { Request } from 'express';

interface AuthRequest extends Request {
  user: { id: string; email?: string };
}

@Controller('chat')
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('send')
  async sendMessage(
    @Req() req: AuthRequest,
    @Body() dto: { bookingId: string; text: string },
  ) {
    const message = await this.chatService.sendMessage(
      dto.bookingId,
      req.user.id,
      dto.text,
    );
    return { success: true, data: message };
  }

  @Get('history/:bookingId')
  getMessages(@Param('bookingId') bookingId: string) {
    const messages = this.chatService.getMessages(bookingId);
    return { success: true, data: messages };
  }
}
