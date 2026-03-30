export declare enum MissionStatus {
    PENDING = "pending",
    PROCESSING = "processing",
    COMPLETED = "completed",
    FAILED = "failed",
    CANCELLED = "cancelled"
}
export declare enum LogLevel {
    DEBUG = "debug",
    INFO = "info",
    WARN = "warn",
    ERROR = "error"
}
export declare enum MissionType {
    ONE_TIME = "one-time",
    RECURRING = "recurring"
}
export interface IMission {
    id: string;
    userPhoneNumber: string;
    targetId: string;
    name: string;
    scheduledTime?: Date;
    cron?: string;
    type: MissionType;
    status: MissionStatus;
    messageContent: string;
    createdAt: Date;
    updatedAt: Date;
    logs?: IMissionLog[];
}
export interface IMissionLog {
    id: string;
    missionId: string;
    level: LogLevel;
    message: string;
    timestamp: Date;
}
