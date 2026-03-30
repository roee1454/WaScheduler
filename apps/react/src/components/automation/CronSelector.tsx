import { useState, useEffect } from "react"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export interface CronSelectorProps {
  value: string;
  onChange: (cron: string) => void;
  customRegister?: any;
}

export const CronSelector = ({ value, onChange, customRegister }: CronSelectorProps) => {
  const [cronType, setCronType] = useState<"daily" | "weekly" | "interval" | "custom">("daily")
  const [cronTime, setCronTime] = useState("09:00")
  const [cronDay, setCronDay] = useState("0")
  const [cronInterval, setCronInterval] = useState("10")
  
  useEffect(() => {
    if (cronType === "custom") return

    let newCron = ""
    if (cronType === "daily") {
      const parts = cronTime.split(":")
      if (parts.length === 2) {
        newCron = `${parseInt(parts[1], 10) || 0} ${parseInt(parts[0], 10) || 0} * * *`
      }
    } else if (cronType === "weekly") {
      const parts = cronTime.split(":")
      if (parts.length === 2) {
        newCron = `${parseInt(parts[1], 10) || 0} ${parseInt(parts[0], 10) || 0} * * ${cronDay}`
      }
    } else if (cronType === "interval") {
      newCron = `*/${cronInterval || 10} * * * *`
    }
    
    if (newCron && newCron !== value) {
      onChange(newCron)
    }
  }, [cronType, cronTime, cronDay, cronInterval, value, onChange])

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="space-y-2">
        <Label>תדירות</Label>
        <Select 
          value={cronType} 
          onValueChange={(v: any) => setCronType(v)}
        >
          <SelectTrigger dir="rtl" className="w-full rounded-xl border-muted-foreground/20">
            <SelectValue placeholder="בחר תדירות" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="interval">כל כמה דקות</SelectItem>
            <SelectItem value="daily">כל יום</SelectItem>
            <SelectItem value="weekly">כל שבוע</SelectItem>
            <SelectItem value="custom">מותאם אישית (Cron)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {cronType === "interval" && (
        <div className="space-y-2 animate-in fade-in zoom-in duration-200">
          <Label>מספר דקות</Label>
          <Input 
          dir="rtl"
            type="number" 
            min="1" 
            value={cronInterval} 
            onChange={(e) => setCronInterval(e.target.value)}
            className="rounded-xl border-muted-foreground/20"
          />
        </div>
      )}

      {(cronType === "daily" || cronType === "weekly") && (
        <div className="space-y-2 animate-in fade-in zoom-in duration-200">
          <Label>שעה</Label>
          <Input 
            type="time" 
            value={cronTime} 
            onChange={(e) => setCronTime(e.target.value)}
            className="rounded-xl border-muted-foreground/20 text-right"
          />
        </div>
      )}

      {cronType === "weekly" && (
        <div className="w-full space-y-2 animate-in fade-in zoom-in duration-200">
          <Label>יום בשבוע</Label>
          <Select value={cronDay} onValueChange={setCronDay}>
            <SelectTrigger dir="rtl" className="w-full rounded-xl border-muted-foreground/20">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">ראשון</SelectItem>
              <SelectItem value="1">שני</SelectItem>
              <SelectItem value="2">שלישי</SelectItem>
              <SelectItem value="3">רביעי</SelectItem>
              <SelectItem value="4">חמישי</SelectItem>
              <SelectItem value="5">שישי</SelectItem>
              <SelectItem value="6">שבת</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      {cronType === "custom" && customRegister && (
        <div className="space-y-2 animate-in fade-in zoom-in duration-200">
          <Label>ביטוי Cron (מתקדם)</Label>
          <Input 
            placeholder="* * * * *" 
            {...customRegister("cron")}
            className="rounded-xl border-muted-foreground/20 font-mono text-left"
            dir="ltr"
          />
          <p className="text-[10px] text-muted-foreground text-right">השתמש בביטוי תקין של Cron</p>
        </div>
      )}
      
      {cronType !== "custom" && (
        <p className="text-[10px] text-muted-foreground mt-2 pointer-events-none">
          ביטוי שנוצר: <code className="bg-muted px-1 rounded" dir="ltr">{value}</code>
        </p>
      )}
    </div>
  )
}
