import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

export interface Ticket {
  id: string;
  userId: string;
  ticketId: string;
  subject: string;
  description: string;
  status: 'OPEN' | 'RESOLVED';
  createdAt: string;
  updatedAt: string;
}

@Injectable()
export class SupportTicketService {
  private readonly filePath = path.resolve(
    process.cwd(),
    'support_tickets.json',
  );

  private readTickets(): Ticket[] {
    try {
      if (!fs.existsSync(this.filePath)) {
        return [];
      }
      const data = fs.readFileSync(this.filePath, 'utf-8');
      return JSON.parse(data) as Ticket[];
    } catch (e) {
      console.error('Error reading support tickets file:', e);
      return [];
    }
  }

  private writeTickets(tickets: Ticket[]): void {
    try {
      fs.writeFileSync(
        this.filePath,
        JSON.stringify(tickets, null, 2),
        'utf-8',
      );
    } catch (e) {
      console.error('Error writing support tickets file:', e);
    }
  }

  async getTickets(userId: string): Promise<Ticket[]> {
    const tickets = this.readTickets();
    return tickets.filter((t) => t.userId === userId);
  }

  async createTicket(
    userId: string,
    subject: string,
    description: string,
  ): Promise<Ticket> {
    const tickets = this.readTickets();

    const randomId = Math.floor(1000 + Math.random() * 9000).toString();
    const ticketId = `TK-${randomId}`;

    const newTicket: Ticket = {
      id: Math.random().toString(36).substring(2, 15),
      userId,
      ticketId,
      subject,
      description,
      status: 'OPEN',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    tickets.push(newTicket);
    this.writeTickets(tickets);

    return newTicket;
  }
}
