import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MissionsService } from './missions.service';
import { MissionSchedulerService } from './mission-scheduler.service';
import { MissionsController } from './missions.controller';
import { MissionEntity } from './entities/mission.entity';
import { MissionLogEntity } from './entities/mission-log.entity';
import { WhatsappModule } from '../whatsapp/whatsapp.module';
@Module({
  imports: [
    TypeOrmModule.forFeature([MissionEntity, MissionLogEntity]),
    WhatsappModule,
  ],
  providers: [MissionsService, MissionSchedulerService],
  controllers: [MissionsController],
  exports: [MissionsService, MissionSchedulerService],
})
export class MissionsModule {}


