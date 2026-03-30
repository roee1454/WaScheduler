import { z } from 'zod';
import { AutomationTriggerType, AutomationConditionType, AutomationActionType } from '@scheduler/types';
export declare const AutomationTriggerSchema: z.ZodObject<{
    type: z.ZodEnum<typeof AutomationTriggerType>;
    params: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
}, z.core.$strip>;
export declare const AutomationConditionSchema: z.ZodObject<{
    type: z.ZodEnum<typeof AutomationConditionType>;
    value: z.ZodAny;
    params: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
}, z.core.$strip>;
export declare const AutomationActionSchema: z.ZodObject<{
    type: z.ZodEnum<typeof AutomationActionType>;
    params: z.ZodRecord<z.ZodString, z.ZodAny>;
}, z.core.$strip>;
export declare const AutomationSchema: z.ZodObject<{
    id: z.ZodOptional<z.ZodString>;
    name: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    targetId: z.ZodString;
    trigger: z.ZodObject<{
        type: z.ZodEnum<typeof AutomationTriggerType>;
        params: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    }, z.core.$strip>;
    conditions: z.ZodArray<z.ZodObject<{
        type: z.ZodEnum<typeof AutomationConditionType>;
        value: z.ZodAny;
        params: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    }, z.core.$strip>>;
    actions: z.ZodArray<z.ZodObject<{
        type: z.ZodEnum<typeof AutomationActionType>;
        params: z.ZodRecord<z.ZodString, z.ZodAny>;
    }, z.core.$strip>>;
    enabled: z.ZodDefault<z.ZodBoolean>;
    allowSelf: z.ZodDefault<z.ZodBoolean>;
    phoneNumber: z.ZodOptional<z.ZodString>;
    createdAt: z.ZodOptional<z.ZodDate>;
    updatedAt: z.ZodOptional<z.ZodDate>;
}, z.core.$strip>;
export type AutomationInput = z.infer<typeof AutomationSchema>;
