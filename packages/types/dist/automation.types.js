export var AutomationTriggerType;
(function (AutomationTriggerType) {
    AutomationTriggerType["MESSAGE_RECEIVED"] = "message_received";
    AutomationTriggerType["PARTICIPANT_JOINED"] = "participant_joined";
    AutomationTriggerType["PARTICIPANT_LEFT"] = "participant_left";
    AutomationTriggerType["GROUP_UPDATED"] = "group_updated";
    AutomationTriggerType["MENTIONED"] = "mentioned";
})(AutomationTriggerType || (AutomationTriggerType = {}));
export var AutomationConditionType;
(function (AutomationConditionType) {
    AutomationConditionType["CONTAINS"] = "contains";
    AutomationConditionType["NOT_CONTAINS"] = "not_contains";
    AutomationConditionType["EQUALS"] = "equals";
    AutomationConditionType["SENDER_IS"] = "sender_is";
    AutomationConditionType["SENDER_NOT_IN_CONTACTS"] = "sender_not_in_contacts";
    AutomationConditionType["IS_MEDIA"] = "is_media";
    AutomationConditionType["TIME_BETWEEN"] = "time_between";
    AutomationConditionType["WEEKDAY_IS"] = "weekday_is";
    AutomationConditionType["MESSAGE_LENGTH_GT"] = "message_length_gt";
    AutomationConditionType["IS_MENTIONED"] = "is_mentioned";
})(AutomationConditionType || (AutomationConditionType = {}));
export var AutomationActionType;
(function (AutomationActionType) {
    AutomationActionType["SEND_MESSAGE"] = "send_message";
    AutomationActionType["REPLY_TO_MESSAGE"] = "reply_to_message";
    AutomationActionType["KICK_PARTICIPANT"] = "kick_participant";
})(AutomationActionType || (AutomationActionType = {}));
//# sourceMappingURL=automation.types.js.map