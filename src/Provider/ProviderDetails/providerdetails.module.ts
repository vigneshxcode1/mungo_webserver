import { Module } from '@nestjs/common';

import { ProviderDetailsController } from './providerdetails.controller';
import { ProviderDetailsService } from './providerdetails.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [ProviderDetailsController],
  providers: [ProviderDetailsService],
})
export class ProviderDetailsModule {}
