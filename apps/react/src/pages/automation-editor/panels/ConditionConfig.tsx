import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { CONDITION_MAP, WEEKDAY_MAP } from '@/lib/automation-metadata';
import { cn } from '@/lib/Utils';
import { AutomationConditionType } from '@scheduler/types';
import { Zap, Info } from 'lucide-react';

interface ConditionConfigProps {
  config: any;
  updateData: (newData: any) => void;
}

export const ConditionConfig = ({ config, updateData }: ConditionConfigProps) => {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label className="text-xs font-bold">סוג תנאי</Label>
        <div className="grid grid-cols-1 gap-2">
          {Object.entries(CONDITION_MAP).map(([type, meta]) => (
            <Button
              key={type}
              variant={config?.type === type ? "default" : "outline"}
              className="justify-start gap-3 rounded-2xl h-auto py-3 px-4 text-sm font-bold flex items-center"
              onClick={() => updateData({
                label: meta.label,
                icon: meta.icon,
                config: { 
                  type,
                  ...(type === AutomationConditionType.TIME_BETWEEN ? { value: '00:00-23:59' } : {})
                }
              })}
            >
              <div className={cn("size-10 rounded-xl flex items-center justify-center shrink-0", config?.type === type ? "bg-white/20" : "bg-blue-500/10 text-blue-500")}>
                <meta.icon className="size-4" />
              </div>
              <div className="flex flex-col text-right gap-0.5 overflow-hidden">
                <span className="truncate">{meta.label}</span>
              </div>
            </Button>
          ))}
        </div>
      </div>

      {config?.type && CONDITION_MAP[config.type] && (
        <div className="bg-primary/5 border border-primary/10 rounded-2xl p-4 flex items-start gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
          <Info className="size-4 mt-0.5 text-primary shrink-0" />
          <p className="text-xs font-medium text-muted-foreground leading-relaxed">
            {CONDITION_MAP[config.type].description}
          </p>
        </div>
      )}

      {[AutomationConditionType.CONTAINS, AutomationConditionType.NOT_CONTAINS, AutomationConditionType.EQUALS, AutomationConditionType.SENDER_IS].includes(config?.type) && (
        <div className="space-y-2">
          <Label className="text-xs font-bold">ערך להשוואה</Label>
          <Input
            placeholder="הקלד טקסט..."
            className="rounded-xl bg-muted/50 border-muted-foreground/10 nodrag nowheel"
            value={config?.value || ''}
            onKeyDown={(e) => e.stopPropagation()}
            onChange={(e) => updateData({
              config: { ...(config || {}), value: e.target.value }
            })}
          />
        </div>
      )}

      {config?.type === AutomationConditionType.MESSAGE_LENGTH_GT && (
        <div className="space-y-2">
          <Label className="text-xs font-bold">אורך מינימלי</Label>
          <Input
            type="number"
            placeholder="0"
            className="rounded-xl bg-muted/50 border-muted-foreground/10 nodrag nowheel"
            value={config?.value || ''}
            onKeyDown={(e) => e.stopPropagation()}
            onChange={(e) => updateData({
              config: { ...(config || {}), value: parseInt(e.target.value) || 0 }
            })}
          />
        </div>
      )}

      {config?.type === AutomationConditionType.TIME_BETWEEN && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mr-1">התחלה</Label>
              <Input
                type="time"
                className="rounded-xl bg-muted/50 border-muted-foreground/10 nodrag nowheel"
                value={(config?.value || '00:00-23:59').split('-')[0]}
                onKeyDown={(e) => e.stopPropagation()}
                onChange={(e) => {
                  const end = (config?.value || '00:00-23:59').split('-')[1];
                  updateData({
                    config: { ...(config || {}), value: `${e.target.value}-${end}` }
                  });
                }}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mr-1">סיום</Label>
              <Input
                type="time"
                className="rounded-xl bg-muted/50 border-muted-foreground/10 nodrag nowheel"
                value={(config?.value || '00:00-23:59').split('-')[1]}
                onKeyDown={(e) => e.stopPropagation()}
                onChange={(e) => {
                  const start = (config?.value || '00:00-23:59').split('-')[0];
                  updateData({
                    config: { ...(config || {}), value: `${start}-${e.target.value}` }
                  });
                }}
              />
            </div>
          </div>
          <p className="text-[10px] text-muted-foreground font-medium text-center bg-muted/30 p-2 rounded-lg">לתשומת לבך: אם שעת הסיום קטנה משעת ההתחלה, התנאי ייחשב כטווח שחולף דרך חצות.</p>
        </div>
      )}

      {config?.type === AutomationConditionType.WEEKDAY_IS && (
        <div className="space-y-2">
          <Label className="text-xs font-bold">ימים בשבוע</Label>
          <div className="flex flex-wrap gap-2">
            {Object.entries(WEEKDAY_MAP).map(([val, label]) => {
              const day = parseInt(val);
              const currentVal = config?.value;
              const isSelected = Array.isArray(currentVal)
                ? currentVal.includes(day)
                : currentVal === day;

              return (
                <Button
                  key={val}
                  variant={isSelected ? "default" : "outline"}
                  size="sm"
                  className="h-9 px-3 rounded-lg font-bold text-xs"
                  onClick={() => {
                    let newValue;
                    const currentValues = Array.isArray(currentVal)
                      ? currentVal
                      : currentVal !== undefined ? [currentVal] : [];

                    if (currentValues.includes(day)) {
                      newValue = currentValues.filter((v: number) => v !== day);
                    } else {
                      newValue = [...currentValues, day];
                    }
                    updateData({
                      config: { ...config, value: newValue }
                    });
                  }}
                >
                  {label}
                </Button>
              );
            })}
          </div>
        </div>
      )}

      {[AutomationConditionType.SENDER_NOT_IN_CONTACTS, AutomationConditionType.IS_MENTIONED, AutomationConditionType.IS_MEDIA].includes(config?.type) && (
        <div className="bg-primary/5 border border-primary/10 rounded-2xl p-4 flex items-center gap-3 animate-in fade-in duration-500">
          <div className="size-8 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
            {React.createElement(CONDITION_MAP[config.type]?.icon || Zap, { className: "size-4" })}
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-primary">{CONDITION_MAP[config.type]?.label}</p>
            <p className="text-[10px] text-muted-foreground font-medium">תנאי זה פעיל כעת ללא צורך בהגדרות נוספות.</p>
          </div>
        </div>
      )}
    </div>
  );
};
