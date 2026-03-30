import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MissionEntity } from './entities/mission.entity';
import { MissionLogEntity } from './entities/mission-log.entity';
import { WhatsappService } from '../whatsapp/whatsapp.service';
import { MissionStatus, LogLevel, MissionType } from '@scheduler/types';
import { CronJob } from 'cron';

@Injectable()
export class MissionSchedulerService implements OnModuleInit {
  private readonly logger = new Logger(MissionSchedulerService.name);

  constructor(
    private readonly schedulerRegistry: SchedulerRegistry,
    @InjectRepository(MissionEntity)
    private readonly missionRepository: Repository<MissionEntity>,
    @InjectRepository(MissionLogEntity)
    private readonly logRepository: Repository<MissionLogEntity>,
    private readonly whatsappService: WhatsappService,
  ) {}

  async onModuleInit() {
    this.logger.log('Initializing Mission Scheduler...');
    await this.rescheduleAllPendingMissions();
  }

  async rescheduleAllPendingMissions() {
    const pendingMissions = await this.missionRepository.find({
      where: { status: MissionStatus.PENDING },
    });

    this.logger.log(`Found ${pendingMissions.length} pending missions to schedule.`);

    for (const mission of pendingMissions) {
      await this.scheduleMission(mission);
    }
  }

  async scheduleMission(mission: MissionEntity) {
    if (mission.type === MissionType.RECURRING) {
      if (!mission.cron) {
        this.logger.error(`Mission ${mission.id} is set to RECURRING but has no cron expression! Skipping.`);
        return;
      }
      try {
        const job = new CronJob(mission.cron, async () => {
          this.logger.log(`Executing recurring mission ${mission.id}`);
          await this.executeMission(mission.id);
        });

        this.schedulerRegistry.addCronJob(`mission-${mission.id}`, job);
        job.start();
        this.logger.log(`Mission ${mission.id} scheduled as recurring with cron: ${mission.cron}`);
      } catch (e) {
        this.logger.error(`Failed to schedule recurring mission ${mission.id} with cron ${mission.cron}:`, e);
      }
      return;
    }

    if (!mission.scheduledTime) {
      this.logger.warn(`Mission ${mission.id} is one-time but has no scheduled time. Skipping.`);
      return;
    }

    const now = new Date();
    const scheduleTime = new Date(mission.scheduledTime);
    const delay = scheduleTime.getTime() - now.getTime();

    if (delay <= 0) {
      this.logger.warn(`Mission ${mission.id} scheduled for ${mission.scheduledTime} is in the past. Executing immediately.`);
      await this.executeMission(mission.id);
      return;
    }

    const callback = async () => {
      this.logger.log(`Executing one-time mission ${mission.id}`);
      await this.executeMission(mission.id);
    };

    const timeout = setTimeout(callback, delay);
    this.schedulerRegistry.addTimeout(`mission-${mission.id}`, timeout);
    this.logger.log(`Mission ${mission.id} scheduled to execute in ${Math.round(delay / 1000)} seconds.`);
  }

  async executeMission(missionId: string) {
    const mission = await this.missionRepository.findOne({
      where: { id: missionId },
    });

    if (!mission || mission.status !== MissionStatus.PENDING) {
      this.logger.warn(`Mission ${missionId} not found or not pending. Skipping execution.`);
      return;
    }

    try {
      const targets = mission.targetId.split(',').map(id => id.trim()).filter(Boolean) || [mission.targetId];
      this.logger.log(`Attempting to send message for mission ${mission.id} to ${targets.length} targets: ${mission.targetId}...`);
      
      const results = [];
      for (const target of targets) {
        try {
          await this.whatsappService.sendMessage(target, mission.messageContent, []);
          results.push({ target, success: true });
          await this.logRepository.save({
            missionId: mission.id,
            level: LogLevel.INFO,
            message: `Message sent successfully to ${target}`,
          });
        } catch (err) {
          const errorMsg = err instanceof Error ? err.message : String(err);
          results.push({ target, success: false, error: errorMsg });
          await this.logRepository.save({
            missionId: mission.id,
            level: LogLevel.ERROR,
            message: `Failed to send to ${target}: ${errorMsg}`,
          });
        }
      }

      const allFailed = results.every(r => !r.success);
      const someFailed = results.some(r => !r.success);

      if (mission.type === MissionType.ONE_TIME) {
        mission.status = allFailed ? MissionStatus.FAILED : MissionStatus.COMPLETED;
      }
      
      await this.missionRepository.save(mission);
      this.logger.log(`Mission ${mission.id} execution finished. Targets: ${targets.length}, Successes: ${results.filter(r => r.success).length}`);

      if (someFailed && !allFailed) {
        await this.logRepository.save({
          missionId: mission.id,
          level: LogLevel.WARN,
          message: `Mission partially succeeded. ${results.filter(r => !r.success).length} targets failed.`,
        });
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      this.logger.error(`Failed to execute mission ${mission.id}: ${errorMessage}`);

      // If it's a one-time mission, we mark it as failed. 
      // Recurring missions will naturally try again on the next schedule.
      if (mission.type === MissionType.ONE_TIME) {
        mission.status = MissionStatus.FAILED;
      }
      
      await this.missionRepository.save(mission);

      await this.logRepository.save({
        missionId: mission.id,
        level: LogLevel.ERROR,
        message: `Execution failed: ${errorMessage}`,
      });
    } finally {
      if (mission.type === MissionType.ONE_TIME) {
        try {
          this.schedulerRegistry.deleteTimeout(`mission-${mission.id}`);
        } catch (e) {
          // Ignore
        }
      }
    }
  }

  cancelMission(missionId: string) {
    // Try to delete timeout
    try {
      this.schedulerRegistry.deleteTimeout(`mission-${missionId}`);
      this.logger.log(`Cancelled timeout for mission ${missionId}`);
    } catch (e) {
      // Ignore
    }

    // Try to delete cron job
    try {
      this.schedulerRegistry.deleteCronJob(`mission-${missionId}`);
      this.logger.log(`Cancelled cron job for mission ${missionId}`);
    } catch (e) {
      // Ignore
    }
  }
}
