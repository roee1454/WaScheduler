import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AutomationEntity } from './entities/automation.entity';
import { AutomationLogEntity } from './entities/automation-log.entity';
import { AutomationService } from './automation.service';
import { AutomationLogsService } from './automation-logs.service';
import { AutomationLogsGateway } from './automation-logs.gateway';
import { AutomationController } from './automation.controller';
import { WhatsappModule } from '../whatsapp/whatsapp.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      AutomationEntity, 
      AutomationLogEntity
    ]),
    WhatsappModule,
  ],
  controllers: [AutomationController],
  providers: [
    AutomationService, 
    AutomationLogsService, 
    AutomationLogsGateway,
  ],
  exports: [AutomationService, AutomationLogsService],
})
export class AutomationModule {}
