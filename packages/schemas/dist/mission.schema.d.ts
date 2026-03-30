import { z } from 'zod';
import { MissionStatus, LogLevel, MissionType } from '@scheduler/types';
export declare const MissionSchema: z.ZodObject<{
    id: z.ZodOptional<z.ZodString>;
    userPhoneNumber: z.ZodString;
    targetId: z.ZodString;
    name: z.ZodString;
    scheduledTime: z.ZodOptional<z.ZodUnion<[z.ZodDate, z.ZodString]>>;
    cron: z.ZodOptional<z.ZodString>;
    type: z.ZodDefault<z.ZodEnum<typeof MissionType>>;
    status: z.ZodDefault<z.ZodEnum<typeof MissionStatus>>;
    messageContent: z.ZodString;
    createdAt: z.ZodOptional<z.ZodDate>;
    updatedAt: z.ZodOptional<z.ZodDate>;
}, z.core.$strip>;
export declare const MissionLogSchema: z.ZodObject<{
    id: z.ZodOptional<z.ZodString>;
    missionId: z.ZodString;
    level: z.ZodDefault<z.ZodEnum<typeof LogLevel>>;
    message: z.ZodString;
    timestamp: z.ZodOptional<z.ZodDate>;
}, z.core.$strip>;
export type MissionInput = z.infer<typeof MissionSchema>;
export type MissionLogInput = z.infer<typeof MissionLogSchema>;
