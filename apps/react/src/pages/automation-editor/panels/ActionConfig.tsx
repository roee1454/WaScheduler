import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { ACTION_MAP } from '@/lib/automation-metadata';
import { cn } from '@/lib/Utils';
import { AutomationActionType } from '@scheduler/types';
import { ShieldAlert, ShieldCheck, Info } from 'lucide-react';
import { MessageTextArea } from '../components/MessageTextArea';

interface ActionConfigProps {
  config: any;
  updateData: (newData: any) => void;
  isBotAdmin: boolean;
  isGlobalTarget: boolean;
  targetId?: string;
}

export const ActionConfig = ({ config, updateData, isBotAdmin, isGlobalTarget, targetId }: ActionConfigProps) => {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label className="text-xs font-bold">סוג פעולה</Label>
        <div className="grid grid-cols-1 gap-2">
          {Object.entries(ACTION_MAP).map(([type, meta]) => (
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
              <div className={cn("size-10 rounded-xl flex items-center justify-center shrink-0", config?.type === type ? "bg-white/20" : "bg-green-500/10 text-green-500")}>
                <meta.icon className="size-5" />
              </div>
              <div className="flex justify-center text-right gap-0.5 overflow-hidden">
                <span className="truncate">{meta.label}</span>
              </div>
            </Button>
          ))}
        </div>
      </div>

      {config?.type === AutomationActionType.KICK_PARTICIPANT && (
        <div className={cn(
          "rounded-2xl p-4 flex flex-col gap-3 animate-in slide-in-from-top-2 duration-300",
          isBotAdmin ? "bg-green-500/5 border border-green-500/20" : "bg-orange-500/5 border border-orange-500/20"
        )}>
          <div className="flex items-center gap-3">
            <div className={cn(
              "size-10 rounded-xl flex items-center justify-center",
              isBotAdmin ? "bg-green-500/10 text-green-500" : "bg-orange-500/10 text-orange-500"
            )}>
              {isBotAdmin ? <ShieldCheck className="size-5" /> : <ShieldAlert className="size-5" />}
            </div>
            <div className="flex-1">
              <p className={cn("text-sm font-black", isBotAdmin ? "text-green-600" : "text-orange-600")}>
                {isBotAdmin ? "אישור מנהל" : "חסר הרשאת מנהל"}
              </p>
              <p className="text-[10px] text-muted-foreground font-medium">
                {isBotAdmin 
                  ? "הבוט מזוהה כמנהל בקבוצה זו. פעולת ההוצאה תעבוד בצורה תקינה."
                  : "שים לב: הבוט אינו מוגדר כמנהל בקבוצה זו. פעולת ההוצאה תיכשל בזמן אמת."}
              </p>
            </div>
          </div>
          {isGlobalTarget && (
            <div className="flex items-start gap-2 text-[10px] text-muted-foreground bg-muted/40 p-2 rounded-lg">
              <Info className="size-3 mt-0.5 shrink-0" />
              <p>באוטומציות רחבות (כל הקבוצות), הפעולה תתבצע רק בקבוצות בהן הבוט מוגדר כמנהל.</p>
            </div>
          )}
        </div>
      )}

      {config?.type && ACTION_MAP[config.type] && (
        <div className="bg-primary/5 border border-primary/10 rounded-2xl p-4 flex items-start gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
          <Info className="size-4 mt-0.5 text-primary shrink-0" />
          <p className="text-xs font-medium text-muted-foreground leading-relaxed">
            {ACTION_MAP[config.type].description}
          </p>
        </div>
      )}

      {(config?.type === AutomationActionType.SEND_MESSAGE ||
        config?.type === AutomationActionType.REPLY_TO_MESSAGE) && (
        <div className="space-y-2">
          <Label className="text-xs font-bold">תוכן ההודעה</Label>
          <MessageTextArea
            targetId={targetId}
            value={config?.params?.content || config?.content || ''}
            onChange={(value: string) => {
              updateData({
                config: {
                  ...(config || {}),
                  content: value,
                  params: { ...(config?.params || {}), content: value }
                }
              });
            }}
          />
        </div>
      )}

    </div>
  );
};
