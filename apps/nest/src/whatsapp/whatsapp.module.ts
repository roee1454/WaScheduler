import { Module } from '@nestjs/common';
import { WhatsappController } from './whatsapp.controller';
import { WhatsappService } from './whatsapp.service';
import { WhatsappGateway } from './whatsapp.gateway';
import { ConfigService } from '@nestjs/config';

@Module({
  controllers: [WhatsappController],
  providers: [WhatsappService, WhatsappGateway, ConfigService],
  exports: [WhatsappService],
})
export class WhatsappModule {}
