import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { LogLevel, IMissionLog } from '@scheduler/types';
import { MissionEntity } from './mission.entity';

@Entity('mission_logs')
export class MissionLogEntity implements IMissionLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'mission_id' })
  missionId: string;

  @Column({
    enum: LogLevel,
    default: LogLevel.INFO,
  })
  level: LogLevel;

  @Column({ type: 'text' })
  message: string;

  @CreateDateColumn({ name: 'timestamp' })
  timestamp: Date;

  @ManyToOne(() => MissionEntity, (mission) => mission.logs, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'mission_id' })
  mission: MissionEntity;
}
