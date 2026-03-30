import { Controller, Get, Post, Body, Param, Put, Delete, Patch } from '@nestjs/common';
import { MissionsService } from './missions.service';
import { MissionStatus, LogLevel } from '@scheduler/types';

@Controller('missions')
export class MissionsController {
  constructor(private readonly missionsService: MissionsService) {}

  @Get()
  findAll() {
    return this.missionsService.findAll();
  }

  @Get(':id/logs')
  getLogs(@Param('id') id: string) {
    return this.missionsService.getLogs(id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.missionsService.findOne(id);
  }

  @Post()
  create(@Body() data: any) {
    return this.missionsService.create(data);
  }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body('status') status: MissionStatus) {
    return this.missionsService.updateStatus(id, status);
  }

  @Post(':id/logs')
  addLog(
    @Param('id') id: string,
    @Body('message') message: string,
    @Body('level') level: LogLevel,
  ) {
    return this.missionsService.addLog(id, message, level);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.missionsService.delete(id);
  }
}
