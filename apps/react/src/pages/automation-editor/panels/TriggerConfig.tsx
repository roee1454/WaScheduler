import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { TRIGGER_MAP } from '@/lib/automation-metadata';
import { cn } from '@/lib/Utils';
import { Info } from 'lucide-react';

interface TriggerConfigProps {
  config: any;
  updateData: (newData: any) => void;
  allowSelf: boolean;
  onAllowSelfChange: (val: boolean) => void;
}

export const TriggerConfig = ({ config, updateData, allowSelf, onAllowSelfChange }: TriggerConfigProps) => {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label className="text-xs font-bold">סוג טריגר</Label>
        <div className="grid grid-cols-1 gap-2">
          {Object.entries(TRIGGER_MAP).map(([type, meta]) => (
            <Button
              key={type}
              variant={config?.type === type ? "default" : "outline"}
              className="justify-start gap-3 rounded-2xl h-auto py-3 px-4 text-sm font-bold flex items-center"
              onClick={() => updateData({
                label: meta.label,
                icon: meta.icon,
                config: { type }
              })}
            >
              <div className={cn("size-10 rounded-xl flex items-center justify-center shrink-0", config?.type === type ? "bg-white/20" : "bg-primary/10 text-primary")}>
                <meta.icon className="size-5" />
              </div>
              <div className="flex flex-col text-right gap-0.5 overflow-hidden">
                <span className="truncate">{meta.label}</span>
              </div>
            </Button>
          ))}
        </div>
      </div>

      {config?.type && TRIGGER_MAP[config.type] && (
        <div className="bg-primary/5 border border-primary/10 rounded-2xl p-4 flex items-start gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
          <Info className="size-4 mt-0.5 text-primary shrink-0" />
          <p className="text-xs font-medium text-muted-foreground leading-relaxed">
            {TRIGGER_MAP[config.type].description}
          </p>
        </div>
      )}

      <div className="pt-4 border-t space-y-4">
        <div className="flex items-center justify-between bg-primary/5 p-4 rounded-2xl border border-primary/10">
          <div className="space-y-0.5">
            <Label className="text-sm font-black">הפעל על הודעות שלי</Label>
            <p className="text-[10px] text-muted-foreground font-medium">מאפשר לאוטומציה להגיב להודעות שאתה שולח (מעולה לבדיקות)</p>
          </div>
          <Switch 
            checked={allowSelf}
            onCheckedChange={onAllowSelfChange}
            className="data-[state=checked]:bg-primary"
          />
        </div>
      </div>
    </div>
  );
};
