import { Injectable } from '@nestjs/common';
import { Subject, Observable } from 'rxjs';
import { filter, map } from 'rxjs/operators';
import { PrismaService } from '../prisma/prisma.service';

export interface NotificationEvent {
  data: {
    id: string;
    title: string;
    body: string;
    type: string;
    bookingId: string;
    peerName: string;
    isRead: boolean;
    createdAt: Date;
  };
}

@Injectable()
export class NotificationService {
  private eventSubject = new Subject<{ userId: string; notification: any }>();

  constructor(private readonly prisma: PrismaService) {}

  async createNotification(
    userId: string,
    title: string,
    body: string,
    bookingId: string,
    peerName: string,
  ) {
    const notification = await this.prisma.notification.create({
      data: {
        userId,
        title,
        body,
        bookingId,
        peerName,
        type: 'CHAT',
      },
    });

    // Dispatch real-time event
    this.eventSubject.next({ userId, notification });
    return notification;
  }

  async getNotifications(userId: string) {
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getUnreadCount(userId: string) {
    const count = await this.prisma.notification.count({
      where: { userId, isRead: false },
    });
    return { count };
  }

  async markAsRead(id: string, userId: string) {
    await this.prisma.notification.updateMany({
      where: { id, userId },
      data: { isRead: true },
    });
    return { success: true };
  }

  async markAllAsRead(userId: string) {
    await this.prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
    return { success: true };
  }

  getEventStream(userId: string): Observable<NotificationEvent> {
    return this.eventSubject.asObservable().pipe(
      filter((event) => event.userId === userId),
      map((event) => ({ data: event.notification })),
    );
  }
}
