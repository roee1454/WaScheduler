import { Button } from '@/components/ui/button';
import { Panel } from '@xyflow/react';
import { Zap, Settings, Plus } from 'lucide-react';
import { cn } from '@/lib/Utils';

interface BlockPickerProps {
  onAdd: (type: 'trigger' | 'condition' | 'action') => void;
  hasTrigger: boolean;
}

export const BlockPicker = ({ onAdd, hasTrigger }: BlockPickerProps) => {
  return (
    <Panel dir='rtl' position="top-right" className="m-4">
      <div className="bg-background/80 backdrop-blur-md p-2 rounded-2xl border border-muted-foreground/10 shadow-xl flex flex-col gap-2 w-48">
        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-2 py-1">הוסף בלוקים</p>
        <Button
          variant="ghost"
          disabled={hasTrigger}
          onClick={(e) => { e.stopPropagation(); onAdd('trigger'); }}
          className={cn(
            "justify-start gap-3 rounded-xl h-12 text-sm font-bold w-full",
            hasTrigger ? "opacity-40 grayscale" : "hover:bg-primary/5 hover:text-primary"
          )}
        >
          <div className="size-8 bg-primary/10 rounded-lg flex items-center justify-center text-primary shrink-0"><Zap className="size-4" /></div>
          <span className="truncate">טריגר</span>
          {hasTrigger && <span className="mr-auto text-[8px] opacity-60 font-black shrink-0">כבר קיים</span>}
        </Button>
        <Button
          variant="ghost"
          onClick={(e) => { e.stopPropagation(); onAdd('condition'); }}
          className="justify-start gap-3 rounded-xl hover:bg-blue-500/5 hover:text-blue-500 h-12 text-sm font-bold w-full"
        >
          <div className="size-8 bg-blue-500/10 rounded-lg flex items-center justify-center text-blue-500 shrink-0"><Settings className="size-4" /></div>
          <span className="truncate">תנאי</span>
        </Button>
        <Button
          variant="ghost"
          onClick={(e) => { e.stopPropagation(); onAdd('action'); }}
          className="justify-start gap-3 rounded-xl hover:bg-green-500/5 hover:text-green-500 h-12 text-sm font-bold w-full"
        >
          <div className="size-8 bg-green-500/10 rounded-lg flex items-center justify-center text-green-500 shrink-0"><Plus className="size-4" /></div>
          <span className="truncate">פעולה</span>
        </Button>
      </div>
    </Panel>
  );
};
