export var MissionStatus;
(function (MissionStatus) {
    MissionStatus["PENDING"] = "pending";
    MissionStatus["PROCESSING"] = "processing";
    MissionStatus["COMPLETED"] = "completed";
    MissionStatus["FAILED"] = "failed";
    MissionStatus["CANCELLED"] = "cancelled";
})(MissionStatus || (MissionStatus = {}));
export var LogLevel;
(function (LogLevel) {
    LogLevel["DEBUG"] = "debug";
    LogLevel["INFO"] = "info";
    LogLevel["WARN"] = "warn";
    LogLevel["ERROR"] = "error";
})(LogLevel || (LogLevel = {}));
export var MissionType;
(function (MissionType) {
    MissionType["ONE_TIME"] = "one-time";
    MissionType["RECURRING"] = "recurring";
})(MissionType || (MissionType = {}));
//# sourceMappingURL=mission.types.js.map