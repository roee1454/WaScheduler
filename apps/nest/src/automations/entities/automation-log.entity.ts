import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { LogLevel, IAutomationLog } from '@scheduler/types';
import { AutomationEntity } from './automation.entity';

@Entity('automation_logs')
export class AutomationLogEntity implements IAutomationLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'automation_id' })
  automationId: string;

  @Column({
    enum: LogLevel,
    default: LogLevel.INFO,
  })
  level: LogLevel;

  @Column({ type: 'text' })
  message: string;

  @CreateDateColumn({ name: 'timestamp' })
  timestamp: Date;

  @Column({ type: 'simple-json', nullable: true })
  metadata?: Record<string, any>;

  @ManyToOne(() => AutomationEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'automation_id' })
  automation: AutomationEntity;
}
