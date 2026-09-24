import {
  Controller,
  Get,
  Post,
  Param,
  Req,
  UseGuards,
  Sse,
  MessageEvent,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { NotificationService } from './notification.service';
import { Request } from 'express';
import { Observable } from 'rxjs';

interface AuthRequest extends Request {
  user: { id: string; email?: string };
}

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Get()
  getNotifications(@Req() req: AuthRequest) {
    return this.notificationService.getNotifications(req.user.id);
  }

  @Get('unread-count')
  getUnreadCount(@Req() req: AuthRequest) {
    return this.notificationService.getUnreadCount(req.user.id);
  }

  @Post('read/:id')
  markAsRead(@Req() req: AuthRequest, @Param('id') id: string) {
    return this.notificationService.markAsRead(id, req.user.id);
  }

  @Post('read-all')
  markAllAsRead(@Req() req: AuthRequest) {
    return this.notificationService.markAllAsRead(req.user.id);
  }

  @Sse('stream')
  streamNotifications(@Req() req: AuthRequest): Observable<MessageEvent> {
    return this.notificationService.getEventStream(
      req.user.id,
    ) as unknown as Observable<MessageEvent>;
  }
}
