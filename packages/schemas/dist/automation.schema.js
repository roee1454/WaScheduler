import { z } from 'zod';
import { AutomationTriggerType, AutomationConditionType, AutomationActionType } from '@scheduler/types';
export const AutomationTriggerSchema = z.object({
    type: z.nativeEnum(AutomationTriggerType),
    params: z.record(z.string(), z.any()).optional(),
});
export const AutomationConditionSchema = z.object({
    type: z.nativeEnum(AutomationConditionType),
    value: z.any(),
    params: z.record(z.string(), z.any()).optional(),
});
export const AutomationActionSchema = z.object({
    type: z.nativeEnum(AutomationActionType),
    params: z.record(z.string(), z.any()),
});
export const AutomationSchema = z.object({
    id: z.string().uuid().optional(),
    name: z.string().min(1).max(100),
    description: z.string().optional(),
    targetId: z.string().min(1),
    trigger: AutomationTriggerSchema,
    conditions: z.array(AutomationConditionSchema),
    actions: z.array(AutomationActionSchema),
    enabled: z.boolean().default(true),
    allowSelf: z.boolean().default(false),
    phoneNumber: z.string().regex(/^\d{7,15}$/, "Invalid phone number format").optional(),
    createdAt: z.date().optional(),
    updatedAt: z.date().optional(),
});
//# sourceMappingURL=automation.schema.js.map