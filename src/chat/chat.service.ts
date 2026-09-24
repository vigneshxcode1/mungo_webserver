import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationService } from '../notification/notification.service';

export interface ChatMessage {
  id: string;
  bookingId: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: Date;
}

@Injectable()
export class ChatService {
  private messages: ChatMessage[] = [];

  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationService: NotificationService,
  ) {}

  async resolveSenderName(userId: string): Promise<string> {
    try {
      const userProfile = await this.prisma.userProfile.findUnique({
        where: { userId },
        select: { fullName: true },
      });
      if (userProfile && userProfile.fullName) {
        return userProfile.fullName;
      }
    } catch (_) {}

    try {
      const provider = await this.prisma.provider.findUnique({
        where: { userId },
        select: { fullName: true },
      });
      if (provider && provider.fullName) {
        return provider.fullName;
      }
    } catch (_) {}

    return 'User';
  }

  async getRecipientId(
    bookingId: string,
    senderId: string,
  ): Promise<string | null> {
    try {
      const booking = await this.prisma.booking.findUnique({
        where: { id: bookingId },
        include: {
          userProfile: true,
          boardingService: { include: { provider: true } },
          groomingService: { include: { provider: true } },
          walkingService: { include: { provider: true } },
          sittingService: { include: { provider: true } },
        },
      });

      if (!booking) return null;

      const customerUserId = booking.userProfile?.userId;
      if (!customerUserId) return null;

      let providerUserId: string | null = null;
      if (
        booking.bookingType === 'BOARDING' &&
        booking.boardingService?.provider
      ) {
        providerUserId = booking.boardingService.provider.userId;
      } else if (
        booking.bookingType === 'GROOMING' &&
        booking.groomingService?.provider
      ) {
        providerUserId = booking.groomingService.provider.userId;
      } else if (
        booking.bookingType === 'WALKING' &&
        booking.walkingService?.provider
      ) {
        providerUserId = booking.walkingService.provider.userId;
      } else if (
        booking.bookingType === 'SITTING' &&
        booking.sittingService?.provider
      ) {
        providerUserId = booking.sittingService.provider.userId;
      }

      if (!providerUserId) return null;

      return senderId === customerUserId ? providerUserId : customerUserId;
    } catch (_) {
      return null;
    }
  }

  async sendMessage(
    bookingId: string,
    senderId: string,
    text: string,
  ): Promise<ChatMessage> {
    const senderName = await this.resolveSenderName(senderId);
    const message: ChatMessage = {
      id: Math.random().toString(36).substring(2, 9),
      bookingId,
      senderId,
      senderName,
      text,
      createdAt: new Date(),
    };
    this.messages.push(message);

    // Send real-time notification
    const recipientId = await this.getRecipientId(bookingId, senderId);
    if (recipientId) {
      await this.notificationService
        .createNotification(
          recipientId,
          senderName,
          text,
          bookingId,
          senderName,
        )
        .catch(() => {});
    }

    return message;
  }

  getMessages(bookingId: string): ChatMessage[] {
    return this.messages
      .filter((m) => m.bookingId === bookingId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }
}
