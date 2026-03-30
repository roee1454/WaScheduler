import { Controller, Get, Post, Body, Param, Delete, Put } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AutomationEntity } from './entities/automation.entity';
import type { AutomationInput } from '@scheduler/schemas';
import { AutomationLogsService } from './automation-logs.service';
import { WhatsappService } from '../whatsapp/whatsapp.service';
import { UnauthorizedException } from '@nestjs/common';

@Controller('automations')
export class AutomationController {
  constructor(
    @InjectRepository(AutomationEntity)
    private readonly automationRepository: Repository<AutomationEntity>,
    private readonly logsService: AutomationLogsService,
    private readonly whatsappService: WhatsappService,
  ) {}

  private async getMyNumber() {
    const data = await this.whatsappService.getAuthData();
    if (!data?.phoneNumber) {
      throw new UnauthorizedException('WhatsApp not connected');
    }
    return data.phoneNumber;
  }

  @Get(':id/logs')
  async getLogs(@Param('id') id: string) {
    return this.logsService.getLogs(id);
  }

  @Delete(':id/logs')
  async clearLogs(@Param('id') id: string) {
    await this.logsService.clearLogs(id);
    return { success: true };
  }

  @Get()
  async findAll() {
    const phoneNumber = await this.getMyNumber();
    return this.automationRepository.find({
      where: { phoneNumber },
      order: { createdAt: 'DESC' },
    });
  }

  @Post()
  async create(@Body() data: AutomationInput) {
    const phoneNumber = await this.getMyNumber();
    const automation = this.automationRepository.create({ ...data, phoneNumber });
    return this.automationRepository.save(automation);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const phoneNumber = await this.getMyNumber();
    return this.automationRepository.findOneBy({ id, phoneNumber });
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() data: Partial<AutomationInput>) {
    const phoneNumber = await this.getMyNumber();
    await this.automationRepository.update({ id, phoneNumber }, data);
    return this.automationRepository.findOneBy({ id, phoneNumber });
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    const phoneNumber = await this.getMyNumber();
    await this.automationRepository.delete({ id, phoneNumber });
    return { success: true };
  }
}
