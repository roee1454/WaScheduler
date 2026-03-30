import { AutomationTriggerType, AutomationActionType, AutomationConditionType } from "@scheduler/types"
import { 
  MessageSquare, UserPlus, UserMinus, Clock, 
  AtSign, Send, Reply, UserX, 
  Search, SearchX, Equal, 
  Image, Calendar, Ruler
} from "lucide-react"

export const TRIGGER_MAP: Record<string, { label: string, description: string, icon: any }> = {
  [AutomationTriggerType.MESSAGE_RECEIVED]: { 
    label: "הודעה התקבלה", 
    description: "מופעל כאשר מתקבלת הודעה חדשה בצאט",
    icon: MessageSquare 
  },
  [AutomationTriggerType.PARTICIPANT_JOINED]: { 
    label: "חבר הצטרף", 
    description: "מופעל כאשר משתמש חדש מצטרף לקבוצה",
    icon: UserPlus 
  },
  [AutomationTriggerType.PARTICIPANT_LEFT]: { 
    label: "חבר עזב", 
    description: "מופעל כאשר משתמש עוזב את הקבוצה",
    icon: UserMinus 
  },
  [AutomationTriggerType.MENTIONED]: { 
    label: "איזכרו אותי", 
    description: "מופעל כאשר מישהו מתייג אותך בהודעה",
    icon: AtSign 
  },
}

export const ACTION_MAP: Record<string, { label: string, description: string, icon: any }> = {
  [AutomationActionType.SEND_MESSAGE]: { 
    label: "שלח הודעה", 
    description: "שליחת הודעת טקסט רגילה לצאט",
    icon: Send 
  },
  [AutomationActionType.REPLY_TO_MESSAGE]: { 
    label: "הגב להודעה", 
    description: "שליחת תגובה ישירה להודעה שהפעילה את האוטומציה",
    icon: Reply 
  },
  [AutomationActionType.KICK_PARTICIPANT]: { 
    label: "הוצא מהקבוצה", 
    description: "הסרת המשתמש ששלח את ההודעה מהקבוצה (דורש הרשאות מנהל)",
    icon: UserX 
  },
}

export const CONDITION_MAP: Record<string, { label: string, description: string, icon: any }> = {
  [AutomationConditionType.CONTAINS]: { 
    label: "מכיל טקסט", 
    description: "בודק אם ההודעה מכילה מילה או ביטוי מסוים",
    icon: Search 
  },
  [AutomationConditionType.NOT_CONTAINS]: { 
    label: "לא מכיל טקסט", 
    description: "בודק אם ההודעה אינה מכילה מילה או ביטוי מסוים",
    icon: SearchX 
  },
  [AutomationConditionType.EQUALS]: { 
    label: "שווה בדיוק", 
    description: "בודק אם תוכן ההודעה זהה לחלוטין לטקסט שהוזן",
    icon: Equal 
  },
  [AutomationConditionType.SENDER_NOT_IN_CONTACTS]: { 
    label: "לא באנשי קשר", 
    description: "בודק אם השולח אינו שמור ברשימת אנשי הקשר שלך",
    icon: UserX 
  },
  [AutomationConditionType.IS_MEDIA]: { 
    label: "מכיל מדיה", 
    description: "בודק אם ההודעה מכילה תמונה, וידאו, קובץ או הודעה קולית",
    icon: Image 
  },
  [AutomationConditionType.WEEKDAY_IS]: { 
    label: "יום בשבוע", 
    description: "מגביל את האוטומציה לימים מסוימים בשבוע",
    icon: Calendar 
  },
  [AutomationConditionType.MESSAGE_LENGTH_GT]: { 
    label: "אורך הודעה", 
    description: "בודק אם אורך ההודעה עולה על מספר תווים מסוים",
    icon: Ruler 
  },
  [AutomationConditionType.TIME_BETWEEN]: { 
    label: "בין השעות", 
    description: "מגביל את האוטומציה לטווח שעות מוגדר ביממה",
    icon: Clock 
  },
  [AutomationConditionType.IS_MENTIONED]: { 
    label: "איזכרו אותי", 
    description: "בודק אם ההודעה כוללת תיוג שלך",
    icon: AtSign 
  },
}

export const WEEKDAY_MAP: Record<number, string> = {
  0: "ראשון",
  1: "שני",
  2: "שלישי",
  3: "רביעי",
  4: "חמישי",
  5: "שישי",
  6: "שבת",
}
