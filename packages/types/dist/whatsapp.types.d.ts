export interface WaParticipantId {
    server: string;
    user: string;
    _serialized: string;
}
export interface WaParticipant {
    id: WaParticipantId;
    isAdmin: boolean;
    isSuperAdmin: boolean;
}
export interface WaGroupMetadata {
    id: string;
    creation: number;
    owner: WaParticipantId;
    subject: string;
    subjectTime: number;
    descTime: number;
    restrict: boolean;
    announce: boolean;
    noFrequentlyForwarded: boolean;
    ephemeralDuration: number;
    disappearingModeTrigger: string;
    disappearingModeInitiatedByMe: boolean;
    membershipApprovalMode: boolean;
    memberAddMode: string;
    reportToAdminMode: boolean;
    size: number;
    support: boolean;
    suspended: boolean;
    terminated: boolean;
    uniqueShortNameMap: Record<string, any>;
    isLidAddressingMode: boolean;
    isParentGroup: boolean;
    isParentGroupClosed: boolean;
    defaultSubgroup: boolean;
    generalSubgroup: boolean;
    generalChatAutoAddDisabled: boolean;
    allowNonAdminSubGroupCreation: boolean;
    lastActivityTimestamp: number;
    lastSeenActivityTimestamp: number;
    hasCapi: boolean;
    participants: WaParticipant[];
    pendingParticipants: any[];
    pastParticipants: any[];
    membershipApprovalRequests: any[];
    subgroupSuggestions: any[];
}
export interface WaContact {
    id: string;
    name?: string;
    shortName?: string;
    pushname?: string;
    type?: string;
    isBusiness?: boolean;
    isEnterprise?: boolean;
    isSmb?: boolean;
    statusMute?: boolean;
    labels?: string[];
    isContactSyncCompleted?: number | boolean;
    textStatusLastUpdateTime?: number;
    isUsernameContact?: boolean;
    syncToAddressbook?: boolean;
    lid?: string;
    phoneNumber?: string;
    formattedName?: string;
    isMe: boolean;
    isMyContact: boolean;
    isPSA?: boolean;
    isUser: boolean;
    isVerified?: boolean;
    isWAContact: boolean;
    profilePicThumbObj?: {
        id: string;
        eurl?: string;
        img: string | null;
        imgFull: string | null;
        tag?: string;
    };
}
export interface WaChat {
    id: string;
    name?: string;
    pushname?: string;
    formattedTitle?: string;
    isGroup: boolean;
    contact: WaContact;
    groupMetadata?: WaGroupMetadata;
    unreadCount?: number;
    isReadOnly?: boolean;
    isLocked?: boolean;
    pic?: string;
    participantsCount?: number;
}
