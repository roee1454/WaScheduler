import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { WhatsappModule } from './whatsapp/whatsapp.module';
import { MissionsModule } from './missions/missions.module';
import { AutomationModule } from './automations/automation.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { DashboardModule } from './dashboard/dashboard.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: '../../.env',
      ignoreEnvFile: process.env.NODE_ENV == "production",
      isGlobal: true,
    }),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', '..', '..', 'react', 'dist'),
      exclude: ['/api/{*path}'],
    }),
    ScheduleModule.forRoot(),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'better-sqlite3',
        database: configService.get<string>('DATABASE_PATH', '../../apps/sqlite/database.sqlite'),
        synchronize: configService.get<string>("NODE_ENV") == "production",
        autoLoadEntities: true,
        entities: [__dirname + '/**/*.entity.{ts,js}']
      }),
    }),
    WhatsappModule,
    MissionsModule,
    AutomationModule,
    DashboardModule,
  ],


  controllers: [AppController],
  providers: [],
})
export class AppModule {}
