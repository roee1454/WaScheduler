import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import type { 
  IAutomation, 
  IAutomationTrigger, 
  IAutomationCondition, 
  IAutomationAction 
} from '@scheduler/types';

@Entity('automations')
export class AutomationEntity implements IAutomation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  description?: string;

  @Column()
  targetId: string;

  @Column({ type: 'simple-json' })
  trigger: IAutomationTrigger;

  @Column({ type: 'simple-json' })
  conditions: IAutomationCondition[];

  @Column({ type: 'simple-json' })
  actions: IAutomationAction[];

  @Column({ default: true })
  enabled: boolean;
  @Column({ default: false })
  allowSelf: boolean;
  
  @Column({ nullable: true })
  phoneNumber?: string;

  @Column({ type: 'simple-json', nullable: true })
  metadata?: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
