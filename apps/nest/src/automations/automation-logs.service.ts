import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AutomationLogEntity } from './entities/automation-log.entity';
import { AutomationLogsGateway } from './automation-logs.gateway';
import { LogLevel } from '@scheduler/types';

@Injectable()
export class AutomationLogsService {
  private readonly logger = new Logger(AutomationLogsService.name);

  constructor(
    @InjectRepository(AutomationLogEntity)
    private readonly logRepository: Repository<AutomationLogEntity>,
    private readonly gateway: AutomationLogsGateway,
  ) {}

  async log(automationId: string, level: LogLevel, message: string, metadata?: Record<string, any>) {
    try {
      const logEntry = this.logRepository.create({
        automationId,
        level,
        message,
        metadata,
      });

      const savedLog = await this.logRepository.save(logEntry);
      
      this.gateway.emitLog(automationId, savedLog);
      
      return savedLog;
    } catch (err) {
      this.logger.error(`Failed to save automation log for ${automationId}`, err);
    }
  }

  async getLogs(automationId: string, limit = 50) {
    return this.logRepository.find({
      where: { automationId },
      order: { timestamp: 'DESC' },
      take: limit,
    });
  }

  async clearLogs(automationId: string) {
    await this.logRepository.delete({ automationId });
  }
}
