import { Button } from '@/components/ui/button';
import { 
  ChevronLeft, Save, Zap, ArrowLeftRight, ArrowUpDown, Terminal 
} from 'lucide-react';
import { cn } from '@/lib/Utils';

interface EditorHeaderProps {
  name?: string;
  layoutDirection: 'horizontal' | 'vertical';
  onLayoutChange: (dir: 'horizontal' | 'vertical') => void;
  onSave: () => void;
  onBack: () => void;
  isSaving?: boolean;
  isDebugOpen: boolean;
  onToggleDebug: () => void;
}

/**
 * Compact HeaderBrand: Back button + Logo + Title integrated
 */
const HeaderBrand = ({ name, onBack }: { name?: string; onBack: () => void }) => (
  <div className="flex items-center gap-2">
    <Button 
      variant="ghost" 
      size="icon" 
      onClick={onBack} 
      className="size-9 rounded-xl hover:bg-primary/5 transition-colors"
    >
      <ChevronLeft className="size-4.5" />
    </Button>
    
    <div className="flex items-center gap-2.5 px-2 py-1 rounded-2xl hover:bg-muted/30 transition-colors group cursor-default">
      <div className="size-8 bg-primary/10 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform duration-300 shadow-inner">
        <Zap className="size-4 text-primary" />
      </div>
      <div className="flex flex-col min-w-0">
        <h1 className="text-base font-black tracking-tight leading-none truncate max-w-[200px]">
          {name || 'אוטומציה חדשה'}
        </h1>
        <span className="text-xs text-muted-foreground/50 font-bold uppercase tracking-wider mt-0.5">
          עורך ויזואלי
        </span>
      </div>
    </div>
  </div>
);

/**
 * Compact LayoutToggle: Minimalist switch
 */
const LayoutToggle = ({ 
  direction, 
  onChange 
}: { 
  direction: 'horizontal' | 'vertical'; 
  onChange: (dir: 'horizontal' | 'vertical') => void 
}) => (
  <div className="flex bg-muted/20 p-0.5 rounded-lg border border-border/40 h-8.5 items-center shadow-sm">
    <Button 
      variant={direction === 'horizontal' ? 'secondary' : 'ghost'} 
      size="sm"
      onClick={() => onChange('horizontal')}
      className={cn(
        "h-7.5 rounded-md px-2.5 gap-1.5 font-bold text-xs transition-all duration-200",
        direction === 'horizontal' ? "bg-background shadow-xs text-primary" : "text-muted-foreground hover:text-foreground"
      )}
    >
      <ArrowLeftRight className="size-3" />
      אופקי
    </Button>
    <Button 
      variant={direction === 'vertical' ? 'secondary' : 'ghost'} 
      size="sm"
      onClick={() => onChange('vertical')}
      className={cn(
        "h-7.5 rounded-md px-2.5 gap-1.5 font-bold text-xs transition-all duration-200",
        direction === 'vertical' ? "bg-background shadow-xs text-primary" : "text-muted-foreground hover:text-foreground"
      )}
    >
      <ArrowUpDown className="size-3" />
      אנכי
    </Button>
  </div>
);

/**
 * Compact HeaderActions: Grouped terminal and save
 */
const HeaderActions = ({ 
  isDebugOpen, 
  onToggleDebug, 
  onSave, 
  isSaving 
}: { 
  isDebugOpen: boolean; 
  onToggleDebug: () => void; 
  onSave: () => void; 
  isSaving?: boolean;
}) => (
  <div className="flex items-center gap-2">
    <Button 
      variant={isDebugOpen ? 'default' : 'outline'}
      onClick={onToggleDebug}
      className={cn(
        "rounded-lg h-8.5 gap-2 font-black px-3 transition-all duration-300 border-border/40 bg-background group overflow-hidden",
        isDebugOpen 
          ? "bg-slate-900 hover:bg-slate-800 text-white shadow-md border-slate-800" 
          : "hover:bg-muted/50 hover:border-primary/20 text-muted-foreground hover:text-foreground"
      )}
    >
      <div className="relative">
        <Terminal className={cn("size-3.5", isDebugOpen ? "text-blue-400" : "group-hover:text-primary transition-colors")} />
        {isDebugOpen && (
          <span className="absolute -top-0.5 -right-0.5 size-1 bg-blue-400 rounded-full animate-ping" />
        )}
      </div>
      <span className="text-xs">דיבאג</span>
    </Button>

    <div className="h-5 w-px bg-border/40 mx-0.5" />

    <Button 
      onClick={onSave} 
      disabled={isSaving}
      className={cn(
        "bg-primary hover:bg-primary/90 text-white rounded-lg h-8.5 px-4 font-black shadow-lg shadow-primary/10 gap-2 transition-all active:scale-[0.97]",
        isSaving && "opacity-70 cursor-not-allowed"
      )}
    >
      {isSaving ? (
        <div className="size-3 border-2 border-white/20 border-t-white animate-spin rounded-full" />
      ) : (
        <Save className="size-3.5" />
      )}
      <span className="text-xs">שמור</span>
    </Button>
  </div>
);

export const EditorHeader = ({
  name,
  layoutDirection,
  onLayoutChange,
  onSave,
  onBack,
  isSaving,
  isDebugOpen,
  onToggleDebug
}: EditorHeaderProps) => {
  return (
    <header className="h-14 border-b bg-background/80 backdrop-blur-xl flex items-center justify-between px-4 z-50 sticky top-0 shadow-[0_1px_2px_rgba(0,0,0,0.03)] selection:bg-primary/10">
      <HeaderBrand name={name} onBack={onBack} />

      <div className="flex items-center gap-4">
        <LayoutToggle direction={layoutDirection} onChange={onLayoutChange} />
        <div className="h-6 w-px bg-border/40" />
        <HeaderActions 
          isDebugOpen={isDebugOpen} 
          onToggleDebug={onToggleDebug} 
          onSave={onSave} 
          isSaving={isSaving} 
        />
      </div>
    </header>
  );
};
