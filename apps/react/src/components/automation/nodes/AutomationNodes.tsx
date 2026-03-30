import * as React from 'react';
import { Handle, Position, type NodeProps, type Node } from '@xyflow/react';
import { Zap, Settings, Plus, MoreHorizontal } from 'lucide-react';
import { cn } from '@/lib/Utils';
import { ACTION_MAP, CONDITION_MAP, WEEKDAY_MAP } from '@/lib/automation-metadata';
import { MentionDecorator } from '@/pages/automation-editor/components/MentionDecorator';

export type AutomationNodeData = {
  label: string;
  type: 'trigger' | 'condition' | 'action';
  icon: React.ElementType;
  config?: any;
  layoutDirection?: 'horizontal' | 'vertical';
};

export type AutomationNode = Node<AutomationNodeData>;

const BaseNode = ({ selected, children, colorClass, icon: Icon, label, typeLabel }: {
  selected?: boolean;
  children?: React.ReactNode;
  colorClass: string;
  icon: React.ElementType;
  label: string;
  typeLabel: string;
}) => (
  <div dir='rtl' className={cn(
    "min-w-[240px] bg-background border-2 rounded-2xl shadow-lg transition-all duration-300 overflow-hidden group",
    selected ? `border-${colorClass} shadow-${colorClass}/20 scale-105` : "border-muted-foreground/10 hover:border-muted-foreground/30",
  )}>
    <div className={cn("h-1.5 w-full", `bg-${colorClass}`)} />
    <div className="p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={cn("size-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110", `bg-${colorClass}/10 text-${colorClass}`)}>
            <Icon className="size-5" />
          </div>
          <div>
            <h3 className="text-sm font-black tracking-tight leading-tight">{label}</h3>
            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">{typeLabel}</p>
          </div>
        </div>
        <button className="text-muted-foreground/40 hover:text-muted-foreground transition-colors">
          <MoreHorizontal className="size-4" />
        </button>
      </div>

      {children}
    </div>
  </div>
);

export const TriggerNode = ({ data, selected }: NodeProps<AutomationNode>) => {
  const isHorizontal = data.layoutDirection !== 'vertical';
  return (
    <div className="relative">
      <BaseNode
        selected={selected}
        colorClass="primary"
        icon={Zap}
        label={data.label}
        typeLabel="טריגר"
      />
      <Handle 
        type="source" 
        position={isHorizontal ? Position.Left : Position.Bottom} 
        className={cn(
          "size-3 bg-primary border-4 border-background",
          isHorizontal ? "-left-1.5!" : "-bottom-1.5!"
        )} 
      />
    </div>
  );
};

export const ConditionNode = ({ data, selected }: NodeProps<AutomationNode>) => {
  const isHorizontal = data.layoutDirection !== 'vertical';
  return (
    <div className="relative">
      <Handle 
        type="target" 
        position={isHorizontal ? Position.Right : Position.Top} 
        className={cn(
          "size-3 bg-blue-500 border-4 border-background",
          isHorizontal ? "-right-1.5!" : "-top-1.5!"
        )} 
      />
      <BaseNode
        selected={selected}
        colorClass="blue-500"
        icon={Settings}
        label={data.label}
        typeLabel="תנאי"
      >
        <div dir='rtl' className="text-[11px] bg-muted/50 p-2.5 rounded-xl border border-border/50 font-bold text-muted-foreground flex flex-col gap-1.5">
          <div className="flex items-center gap-2 opacity-70">
            <span className="size-1.5 rounded-full bg-blue-500" />
            <span>{CONDITION_MAP[data.config?.type]?.label || 'תנאי לא מוגדר'}</span>
          </div>
          {data.config?.type === 'weekday_is' ? (
            <div className="text-primary font-black">
              {Array.isArray(data.config.value)
                ? data.config.value.map((d: number) => WEEKDAY_MAP[d]).filter(Boolean).join(', ')
                : (data.config.value !== undefined ? WEEKDAY_MAP[data.config.value] : 'בחר ימים')}
            </div>
          ) : data.config?.type === 'time_between' ? (
            <div className="text-primary font-black">
              {data.config.value || '00:00 - 23:59'}
            </div>
          ) : ['sender_not_in_contacts', 'is_mentioned', 'is_media'].includes(data.config?.type) ? (
            <div className="text-primary font-black px-2 py-0.5 bg-primary/5 rounded-lg border border-primary/10 w-fit">
              פעיל
            </div>
          ) : data.config?.value ? (
            <div className="text-primary font-black truncate">
              {String(data.config.value)}
            </div>
          ) : (
            <div className="text-muted-foreground/40 italic font-medium">המנה מחכה להגדרה...</div>
          )}
        </div>
      </BaseNode>
      <Handle 
        type="source" 
        position={isHorizontal ? Position.Left : Position.Bottom} 
        className={cn(
          "size-3 bg-blue-500 border-4 border-background",
          isHorizontal ? "-left-1.5!" : "-bottom-1.5!"
        )} 
      />
    </div>
  );
};

export const ActionNode = ({ data, selected }: NodeProps<AutomationNode>) => {
  const isHorizontal = data.layoutDirection !== 'vertical';
  return (
    <div className="relative">
      <Handle 
        type="target" 
        position={isHorizontal ? Position.Right : Position.Top} 
        className={cn(
          "size-3 bg-green-500 border-4 border-background",
          isHorizontal ? "-right-1.5!" : "-top-1.5!"
        )} 
      />
      <BaseNode
        selected={selected}
        colorClass="green-500"
        icon={Plus}
        label={data.label}
        typeLabel="פעולה"
      >
        <div className="text-[11px] bg-muted/50 p-2.5 rounded-xl border border-border/50 font-bold text-muted-foreground flex flex-col gap-1.5">
          <div className="flex items-center gap-2 opacity-70">
            <span className="size-1.5 rounded-full bg-green-500" />
            <span>{ACTION_MAP[data.config?.type]?.label || 'פעולה לא מוגדרת'}</span>
          </div>
          {data.config?.params?.content || data.config?.content ? (
            <MentionDecorator 
              text={data.config?.params?.content || data.config?.content} 
              className="text-primary font-black line-clamp-2" 
            />
          ) : (
            <div className="text-muted-foreground/40 italic font-medium">ממתין לתוכן...</div>
          )}
        </div>
      </BaseNode>
      <Handle 
        type="source" 
        position={isHorizontal ? Position.Left : Position.Bottom} 
        className={cn(
          "size-3 bg-green-500 border-4 border-background",
          isHorizontal ? "-left-1.5!" : "-bottom-1.5!"
        )} 
      />
    </div>
  );
};
