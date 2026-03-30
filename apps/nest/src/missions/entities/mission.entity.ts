import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { MissionStatus, IMission, MissionType } from '@scheduler/types';
import { MissionLogEntity } from './mission-log.entity';

@Entity('missions')
export class MissionEntity implements IMission {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_phone_number' })
  userPhoneNumber: string;

  @Column({ name: 'target_id' })
  targetId: string;

  @Column()
  name: string;

  @Column({ name: 'scheduled_time', nullable: true })
  scheduledTime?: Date;

  @Column({ nullable: true })
  cron?: string;

  @Column({
    enum: MissionType,
    default: MissionType.ONE_TIME,
  })
  type: MissionType;

  @Column({
    enum: MissionStatus,
    default: MissionStatus.PENDING,
  })
  status: MissionStatus;

  @Column({ name: 'message_content', type: 'text' })
  messageContent: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => MissionLogEntity, (log) => log.mission)
  logs: MissionLogEntity[];
}
