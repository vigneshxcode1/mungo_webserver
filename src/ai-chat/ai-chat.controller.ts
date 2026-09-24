import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { AiChatService } from './ai-chat.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('ai-chat')
@UseGuards(JwtAuthGuard)
export class AiChatController {
  constructor(private readonly aiChatService: AiChatService) {}

  @Post('send')
  async sendMessage(@Body() body: { history: any[]; message: string }) {
    const reply = await this.aiChatService.sendMessage(
      body.history || [],
      body.message,
    );
    return { success: true, data: { text: reply } };
  }
}
