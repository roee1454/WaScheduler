import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MissionEntity } from './entities/mission.entity';
import { MissionLogEntity } from './entities/mission-log.entity';
import { MissionSchedulerService } from './mission-scheduler.service';
import { LogLevel, MissionStatus } from '@scheduler/types';
import { WhatsappService } from '../whatsapp/whatsapp.service';
import { UnauthorizedException } from '@nestjs/common';

@Injectable()
export class MissionsService {
  constructor(
    @InjectRepository(MissionEntity)
    private readonly missionRepository: Repository<MissionEntity>,
    @InjectRepository(MissionLogEntity)
    private readonly logRepository: Repository<MissionLogEntity>,
    private readonly schedulerService: MissionSchedulerService,
    private readonly whatsappService: WhatsappService,
  ) {}

  private async getMyNumber() {
    const data = await this.whatsappService.getAuthData();
    if (!data?.phoneNumber) {
      throw new UnauthorizedException('WhatsApp not connected');
    }
    return data.phoneNumber;
  }

  async findAll(): Promise<MissionEntity[]> {
    const userPhoneNumber = await this.getMyNumber();
    return this.missionRepository.find({
      where: { userPhoneNumber },
      relations: ['logs'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<MissionEntity> {
    const userPhoneNumber = await this.getMyNumber();
    const mission = await this.missionRepository.findOne({
      where: { id, userPhoneNumber },
      relations: ['logs'],
    });
    if (!mission) {
      throw new NotFoundException(`Mission with ID ${id} not found`);
    }
    return mission;
  }

  async create(data: Partial<MissionEntity>): Promise<MissionEntity> {
    const userPhoneNumber = await this.getMyNumber();
    const mission = this.missionRepository.create({ ...data, userPhoneNumber });
    const saved = await this.missionRepository.save(mission);
    await this.schedulerService.scheduleMission(saved);
    return saved;
  }

  async updateStatus(id: string, status: MissionStatus): Promise<MissionEntity> {
    const mission = await this.findOne(id);
    mission.status = status;
    
    if (status !== MissionStatus.PENDING) {
      this.schedulerService.cancelMission(id);
    } else {
      await this.schedulerService.scheduleMission(mission);
    }

    return this.missionRepository.save(mission);
  }

  async addLog(missionId: string, message: string, level: LogLevel = LogLevel.INFO): Promise<MissionLogEntity> {
    await this.findOne(missionId);
    const log = this.logRepository.create({
      missionId,
      message,
      level,
    });
    return this.logRepository.save(log);
  }

  async getLogs(id: string): Promise<MissionLogEntity[]> {
    await this.findOne(id);
    return this.logRepository.find({
      where: { missionId: id },
      order: { timestamp: 'ASC' },
    });
  }

  async delete(id: string): Promise<void> {
    const mission = await this.findOne(id);
    this.schedulerService.cancelMission(id);
    await this.missionRepository.remove(mission);
  }
}
