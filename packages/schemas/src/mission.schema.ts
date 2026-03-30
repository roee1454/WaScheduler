import { z } from 'zod';
import { MissionStatus, LogLevel, MissionType } from '@scheduler/types';

export const MissionSchema = z.object({
  id: z.string().uuid().optional(),
  userPhoneNumber: z.string().regex(/^\d{7,15}$/, "Invalid phone number format"),
  targetId: z.string().min(1),
  name: z.string().min(1).max(100),
  scheduledTime: z.date().or(z.string().datetime()).optional(),
  cron: z.string().optional(),
  type: z.nativeEnum(MissionType).default(MissionType.ONE_TIME),
  status: z.nativeEnum(MissionStatus).default(MissionStatus.PENDING),
  messageContent: z.string().min(1),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

export const MissionLogSchema = z.object({
  id: z.string().uuid().optional(),
  missionId: z.string().uuid(),
  level: z.nativeEnum(LogLevel).default(LogLevel.INFO),
  message: z.string().min(1),
  timestamp: z.date().optional(),
});

export type MissionInput = z.infer<typeof MissionSchema>;
export type MissionLogInput = z.infer<typeof MissionLogSchema>;
