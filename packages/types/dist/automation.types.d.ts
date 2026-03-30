import { LogLevel } from './mission.types.js';
export declare enum AutomationTriggerType {
    MESSAGE_RECEIVED = "message_received",
    PARTICIPANT_JOINED = "participant_joined",
    PARTICIPANT_LEFT = "participant_left",
    GROUP_UPDATED = "group_updated",
    MENTIONED = "mentioned"
}
export declare enum AutomationConditionType {
    CONTAINS = "contains",
    NOT_CONTAINS = "not_contains",
    EQUALS = "equals",
    SENDER_IS = "sender_is",
    SENDER_NOT_IN_CONTACTS = "sender_not_in_contacts",
    IS_MEDIA = "is_media",
    TIME_BETWEEN = "time_between",
    WEEKDAY_IS = "weekday_is",
    MESSAGE_LENGTH_GT = "message_length_gt",
    IS_MENTIONED = "is_mentioned"
}
export declare enum AutomationActionType {
    SEND_MESSAGE = "send_message",
    REPLY_TO_MESSAGE = "reply_to_message",
    KICK_PARTICIPANT = "kick_participant"
}
export interface IAutomationTrigger {
    type: AutomationTriggerType;
    params?: Record<string, any>;
}
export interface IAutomationCondition {
    type: AutomationConditionType;
    value: any;
    params?: Record<string, any>;
}
export interface IAutomationAction {
    type: AutomationActionType;
    params: Record<string, any>;
}
export interface IAutomation {
    id: string;
    name: string;
    description?: string;
    targetId: string;
    trigger: IAutomationTrigger;
    conditions: IAutomationCondition[];
    actions: IAutomationAction[];
    enabled: boolean;
    allowSelf: boolean;
    phoneNumber?: string;
    metadata?: Record<string, any>;
    createdAt: Date;
    updatedAt: Date;
}
export interface IAutomationLog {
    id: string;
    automationId: string;
    level: LogLevel;
    message: string;
    timestamp: Date;
    metadata?: Record<string, any>;
}
