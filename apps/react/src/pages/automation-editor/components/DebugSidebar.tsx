import * as React from 'react';
import { Terminal, Trash2, X, Activity, AlertCircle, Info, Bug } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/Utils';
import { format } from 'date-fns';
import { LogLevel, type IAutomationLog } from '@scheduler/types';

interface DebugSidebarProps {
  logs: IAutomationLog[];
  isConnected: boolean;
  onClear: () => void;
  onClose: () => void;
}

const LogIcon = ({ level }: { level: LogLevel }) => {
  switch (level) {
    case LogLevel.ERROR: return <AlertCircle className="size-3 text-red-500" />;
    case LogLevel.WARN: return <AlertCircle className="size-3 text-yellow-500" />;
    case LogLevel.DEBUG: return <Bug className="size-3 text-blue-400" />;
    default: return <Info className="size-3 text-green-400" />;
  }
};

export const DebugSidebar = ({ logs, isConnected, onClear, onClose }: DebugSidebarProps) => {
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (scrollRef.current) {
      const scrollContainer = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  }, [logs]);

  return (
    <div className="absolute top-4 left-4 bottom-4 w-96 bg-background/50 backdrop-blur-xl border border-muted-foreground/10 rounded-3xl shadow-2xl flex flex-col z-50 overflow-hidden animate-in slide-in-from-left duration-300">
      <div className="p-4 border-b flex items-center justify-between bg-muted/20">
        <div className="flex items-center gap-3">
          <div className="size-8 bg-primary/10 rounded-lg flex items-center justify-center">
            <Terminal className="size-4 text-primary" />
          </div>
          <div>
            <h2 className="text-sm font-black leading-none">לוגים בזמן אמת</h2>
            <div className="flex items-center gap-1.5 mt-1">
              <div className={cn("size-1.5 rounded-full animate-pulse", isConnected ? "bg-green-500" : "bg-red-500")} />
              <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">
                {isConnected ? 'מחובר' : 'מנותק'}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={onClear} className="rounded-lg size-8 text-muted-foreground hover:text-red-500">
            <Trash2 className="size-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={onClose} className="rounded-lg size-8">
            <X className="size-4" />
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden bg-[#0d0d0d] p-0 font-mono text-[11px] leading-relaxed">
        <ScrollArea dir='rtl' className="h-full" ref={scrollRef}>
          <div className="p-4 flex flex-col gap-1.5 min-h-full">
            {logs.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground/30 py-20 pointer-events-none">
                <Activity className="size-12 mb-4 opacity-10" />
                <p className="font-bold">ממתין לפעילות...</p>
              </div>
            ) : (
              logs.map((log) => (
                <div key={log.id} className="group flex gap-3 border-b border-white/5 pb-1.5 last:border-0 hover:bg-white/5 transition-colors p-1 rounded">
                  <span className="text-white/20 select-none shrink-0 font-bold w-12 text-left">
                    {format(new Date(log.timestamp), 'HH:mm:ss')}
                  </span>
                  <div className="shrink-0 mt-0.5">
                    <LogIcon level={log.level} />
                  </div>
                  <div className={cn(
                    "flex-1 wrap-break-word font-medium text-left",
                    log.level === LogLevel.ERROR ? "text-red-400" : 
                    log.level === LogLevel.WARN ? "text-yellow-400" :
                    log.level === LogLevel.DEBUG ? "text-blue-300" : "text-green-500/90"
                  )}>
                    {log.message}
                    {log.metadata && Object.keys(log.metadata).length > 0 && (
                      <pre className="mt-1 text-[9px] text-white/30 overflow-x-auto bg-black/40 p-1.5 rounded border border-white/5 text-left" dir="ltr">
                        {JSON.stringify(log.metadata, null, 2)}
                      </pre>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};
