import { useForm, useFieldArray, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { AutomationSchema, type AutomationInput } from "@scheduler/schemas"
import { 
  AutomationTriggerType, 
  AutomationConditionType, 
  AutomationActionType 
} from "@scheduler/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Plus, Trash2 } from "lucide-react"
import { ChatSelector } from "../chat/ChatSelector"

interface AutomationConstructorProps {
  defaultValues?: Partial<AutomationInput>
  onSubmit: (data: AutomationInput) => void
  onCancel: () => void
  targetId?: string
}

export function AutomationConstructor({ 
  defaultValues, 
  onSubmit, 
  onCancel,
  targetId = "all"
}: AutomationConstructorProps) {
  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<AutomationInput>({
    resolver: zodResolver(AutomationSchema as any),
    defaultValues: {
      name: "",
      targetId: targetId,
      trigger: { type: AutomationTriggerType.MESSAGE_RECEIVED },
      conditions: [],
      actions: [{ type: AutomationActionType.SEND_MESSAGE, params: { content: "" } }],
      enabled: true,
      ...defaultValues,
    },
  })

  const { fields: conditionFields, append: appendCondition, remove: removeCondition } = useFieldArray({
    control,
    name: "conditions",
  })

  const { fields: actionFields, append: appendAction, remove: removeAction } = useFieldArray({
    control,
    name: "actions",
  })

  const triggerType = watch("trigger.type")

  const renderConditionValue = (index: number, type: AutomationConditionType) => {
    switch (type) {
      case AutomationConditionType.SENDER_NOT_IN_CONTACTS:
      case AutomationConditionType.IS_MEDIA:
        return null;
      
      case AutomationConditionType.WEEKDAY_IS:
        return (
          <Select 
            value={watch(`conditions.${index}.value`)} 
            onValueChange={(v) => setValue(`conditions.${index}.value`, v)}
          >
            <SelectTrigger className="flex-1 rounded-xl border-muted-foreground/20 h-12 bg-background">
              <SelectValue placeholder="בחר יום" />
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
        );

      case AutomationConditionType.MESSAGE_LENGTH_GT:
        return (
          <Input
            type="number"
            placeholder="אורך הודעה מינימלי..."
            {...register(`conditions.${index}.value` as const)}
            className="flex-1 rounded-xl border-muted-foreground/20 bg-background"
          />
        );

      default:
        return (
          <Input
            placeholder="ערך..."
            {...register(`conditions.${index}.value` as const)}
            className="flex-1 rounded-xl border-muted-foreground/20 bg-background"
          />
        );
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="h-full flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex-1 overflow-y-auto custom-scrollbar" dir="rtl">
        <div className="space-y-8 px-8 py-6 pb-8">
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">שם האוטומציה</Label>
                <Input
                  id="name"
                  placeholder="למשל: ברוכים הבאים לקבוצה"
                  {...register("name")}
                  className="rounded-xl border-muted-foreground/20 h-12"
                />
                {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
              </div>

              <div className="space-y-2">
                <Label>יעד (צאט/קבוצה)</Label>
                <Controller
                  control={control}
                  name="targetId"
                  render={({ field }) => (
                    <div className="flex gap-2">
                      <ChatSelector 
                        value={field.value} 
                        onChange={field.onChange} 
                        isMulti={true}
                      />
                    </div>
                  )}
                />
              </div>
            </div>
          </div>

          <div className="p-6 bg-muted/30 rounded-2xl border border-muted-foreground/10 space-y-6">
            {/* Trigger Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold">1</div>
                <Label className="text-base font-bold">מתי להפעיל? (טריגר)</Label>
              </div>
              
              <Select 
                value={triggerType} 
                onValueChange={(v) => setValue("trigger.type", v as any)}
              >
                <SelectTrigger className="rounded-xl border-muted-foreground/20 h-12 bg-background">
                  <SelectValue placeholder="בחר טריגר" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={AutomationTriggerType.MESSAGE_RECEIVED}>הודעה התקבלה</SelectItem>
                  <SelectItem value={AutomationTriggerType.PARTICIPANT_JOINED}>חבר חדש הצטרף לקבוצה</SelectItem>
                  <SelectItem value={AutomationTriggerType.PARTICIPANT_LEFT}>מישהו עזב את הקבוצה</SelectItem>
                  <SelectItem value={AutomationTriggerType.MENTIONED}>מישהו תייג את הבוט</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Conditions Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="size-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500 font-bold">2</div>
                  <Label className="text-base font-bold">באילו תנאים? (אופציונלי)</Label>
                </div>
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm" 
                  onClick={() => appendCondition({ type: AutomationConditionType.CONTAINS, value: "" })}
                  className="rounded-xl border-blue-500/20 text-blue-500 hover:bg-blue-500/10"
                >
                  <Plus className="size-4 mr-1" />
                  הוסף תנאי
                </Button>
              </div>

              <div className="space-y-3">
                {conditionFields.map((field, index) => {
                  const cType = watch(`conditions.${index}.type`)
                  return (
                    <div key={field.id} className="flex gap-2 items-start animate-in zoom-in-95 duration-200">
                      <Select 
                        value={cType} 
                        onValueChange={(v) => {
                          setValue(`conditions.${index}.type`, v as any)
                          // Reset value if it's no longer needed
                          if (v === AutomationConditionType.SENDER_NOT_IN_CONTACTS || v === AutomationConditionType.IS_MEDIA) {
                            setValue(`conditions.${index}.value`, true)
                          }
                        }}
                      >
                        <SelectTrigger className="w-[180px] rounded-xl border-muted-foreground/20 h-12 bg-background">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={AutomationConditionType.CONTAINS}>מכיל טקסט</SelectItem>
                          <SelectItem value={AutomationConditionType.NOT_CONTAINS}>לא מכיל טקסט</SelectItem>
                          <SelectItem value={AutomationConditionType.EQUALS}>שווה בדיוק ל-</SelectItem>
                          <SelectItem value={AutomationConditionType.SENDER_NOT_IN_CONTACTS}>השולח לא באנשי קשר</SelectItem>
                          <SelectItem value={AutomationConditionType.IS_MEDIA}>מכיל תמונה/וידאו</SelectItem>
                          <SelectItem value={AutomationConditionType.WEEKDAY_IS}>יום בשבוע</SelectItem>
                          <SelectItem value={AutomationConditionType.MESSAGE_LENGTH_GT}>אורך הודעה {">"}</SelectItem>
                        </SelectContent>
                      </Select>

                      {renderConditionValue(index, cType)}

                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => removeCondition(index)}
                        className="text-destructive hover:bg-destructive/10 rounded-xl size-12"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Actions Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="size-8 rounded-lg bg-green-500/10 flex items-center justify-center text-green-500 font-bold">3</div>
                  <Label className="text-base font-bold">מה לעשות? (פעולות)</Label>
                </div>
              </div>

              <div className="space-y-4">
                {actionFields.map((field, index) => (
                  <div key={field.id} className="p-4 bg-background rounded-xl border border-muted-foreground/10 space-y-4 relative group">
                    {actionFields.length > 1 && (
                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => removeAction(index)}
                        className="absolute top-2 left-2 text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    )}

                    <div className="grid grid-cols-1 gap-4">
                      <div className="space-y-2">
                        <Label>סוג פעולה</Label>
                        <Select 
                          value={watch(`actions.${index}.type`)} 
                          onValueChange={(v) => setValue(`actions.${index}.type`, v as any)}
                        >
                          <SelectTrigger className="rounded-xl border-muted-foreground/20 h-12">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value={AutomationActionType.SEND_MESSAGE}>שלח הודעה</SelectItem>
                            <SelectItem value={AutomationActionType.REPLY_TO_MESSAGE}>הגב להודעה המקורית</SelectItem>
                            <SelectItem value={AutomationActionType.KICK_PARTICIPANT}>הוצא מהקבוצה (דורש אדמין)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {watch(`actions.${index}.type`) !== AutomationActionType.KICK_PARTICIPANT && (
                        <div className="space-y-2">
                          <Label>תוכן ההודעה</Label>
                          <textarea
                            {...register(`actions.${index}.params.content` as const)}
                            className="w-full min-h-[100px] bg-background rounded-xl border border-muted-foreground/20 p-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50"
                            placeholder="כתוב את ההודעה כאן..."
                          />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm" 
                  onClick={() => appendAction({ type: AutomationActionType.SEND_MESSAGE, params: { content: "" } })}
                  className="w-full rounded-xl border-dashed border-green-500/20 text-green-600 hover:bg-green-500/10 h-11"
                >
                  <Plus className="size-4 mr-1" />
                  הוסף פעולה נוספת
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex items-center justify-end gap-3 p-8 bg-background border-t border-muted-foreground/10 shrink-0">
        <Button type="button" variant="ghost" onClick={onCancel} className="rounded-xl px-6">
          ביטול
        </Button>
        <Button type="submit" className="rounded-xl px-10 h-12 font-bold shadow-lg shadow-primary/20 text-white">
          שמור אוטומציה
        </Button>
      </div>
    </form>
  )
}

