import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';
import { MissionEntity } from '../missions/entities/mission.entity';
import { AutomationEntity } from '../automations/entities/automation.entity';
import { MissionLogEntity } from '../missions/entities/mission-log.entity';
import { AutomationLogEntity } from '../automations/entities/automation-log.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      MissionEntity,
      AutomationEntity,
      MissionLogEntity,
      AutomationLogEntity,
    ]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
