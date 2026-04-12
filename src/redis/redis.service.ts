import { Injectable, OnModuleInit } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit {
  private client: Redis;

  constructor() {
    const redisUrl = process.env.REDIS_URL;

    if (!redisUrl) {
      throw new Error('❌ REDIS_URL is not defined in .env');
    }

    this.client = new Redis(redisUrl, {
      tls: {},
      maxRetriesPerRequest: 3,
    });
  }

  onModuleInit() {
    this.client.on('connect', () => {
      console.log('✅ Redis connected');
    });

    this.client.on('error', (err) => {
      console.error('❌ Redis error:', err);
    });
  }

  getClient() {
    return this.client;
  }
}