import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, MoreThan } from 'typeorm';
import { MissionEntity } from '../missions/entities/mission.entity';
import { AutomationEntity } from '../automations/entities/automation.entity';
import { MissionLogEntity } from '../missions/entities/mission-log.entity';
import { AutomationLogEntity } from '../automations/entities/automation-log.entity';
import { MissionStatus, LogLevel } from '@scheduler/types';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(MissionEntity)
    private readonly missionRepository: Repository<MissionEntity>,
    @InjectRepository(AutomationEntity)
    private readonly automationRepository: Repository<AutomationEntity>,
    @InjectRepository(MissionLogEntity)
    private readonly missionLogRepository: Repository<MissionLogEntity>,
    @InjectRepository(AutomationLogEntity)
    private readonly automationLogRepository: Repository<AutomationLogEntity>,
  ) {}

  async getStats(userPhoneNumber?: string) {
    const whereCondition = userPhoneNumber ? { userPhoneNumber } : {};
    const authCondition = userPhoneNumber ? { phoneNumber: userPhoneNumber } : {};

    const [totalMissions, activeMissions, totalAutomations, enabledAutomations] = await Promise.all([
      this.missionRepository.count({ where: whereCondition }),
      this.missionRepository.count({ where: { ...whereCondition, status: MissionStatus.PENDING } }),
      this.automationRepository.count({ where: authCondition }),
      this.automationRepository.count({ where: { ...authCondition, enabled: true } }),
    ]);

    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const [recentMissionLogs, recentAutomationLogs] = await Promise.all([
      this.missionLogRepository.find({
        where: { timestamp: MoreThan(twentyFourHoursAgo) },
        take: 5,
        order: { timestamp: 'DESC' },
        relations: ['mission'],
      }),
      this.automationLogRepository.find({
        where: { timestamp: MoreThan(twentyFourHoursAgo) },
        take: 5,
        order: { timestamp: 'DESC' },
        relations: ['automation'],
      }),
    ]);

    return { 
      missions: {
        total: totalMissions,
        active: activeMissions,
      },
      automations: {
        total: totalAutomations,
        active: enabledAutomations,
      },
      recentActivity: [
        ...recentMissionLogs.map(log => ({
          id: log.id,
          type: 'mission',
          name: log.mission?.name || 'Unknown Mission',
          message: log.message,
          timestamp: log.timestamp,
          level: log.level,
        })),
        ...recentAutomationLogs.map(log => ({
          id: log.id,
          type: 'automation',
          name: log.automation?.name || 'Unknown Automation',
          message: log.message,
          timestamp: log.timestamp,
          level: log.level,
        })),
      ].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()).slice(0, 10),
    };
  }
}
