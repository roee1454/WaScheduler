import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get('health')
  getHealth() {
    return { status: 'sys_ok', timestamp: new Date().toISOString() };
  }
}