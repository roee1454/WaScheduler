import * as React from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/Utils';
import { Trash2 } from 'lucide-react';
import { TriggerConfig } from '../panels/TriggerConfig';
import { ActionConfig } from '../panels/ActionConfig';
import { ConditionConfig } from '../panels/ConditionConfig';

interface EditorSidebarProps {
  selectedNode: any;
  onClose: () => void;
  onUpdateNodeData: (nodeId: string, newData: any) => void;
  onDeleteNode: (nodeId: string) => void;
  allowSelf: boolean;
  onAllowSelfChange: (val: boolean) => void;
  isBotAdmin: boolean;
  isGlobalTarget: boolean;
  targetId?: string;
}

export const EditorSidebar = ({
  selectedNode,
  onClose,
  onUpdateNodeData,
  onDeleteNode,
  allowSelf,
  onAllowSelfChange,
  isBotAdmin,
  isGlobalTarget,
  targetId
}: EditorSidebarProps) => {
  if (!selectedNode) return null;

  return (
    <div className="absolute top-4 right-4 bottom-4 w-80 bg-background border border-muted-foreground/10 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-300 z-50">
      <div className="p-6 border-b bg-muted/20">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">הגדרות בלוק</span>
          <Button variant="ghost" size="icon" className="size-8 rounded-full" onClick={onClose}>×</Button>
        </div>
        <div className="flex items-center gap-3">
          <div className={cn(
            "size-10 rounded-xl flex items-center justify-center",
            selectedNode.type === 'trigger' ? "bg-primary/10 text-primary" :
              selectedNode.type === 'condition' ? "bg-blue-500/10 text-blue-500" : "bg-green-500/10 text-green-500"
          )}>
            {React.createElement(selectedNode.data.icon, { className: "size-5" })}
          </div>
          <div>
            <h3 className="text-sm font-black tracking-tight">{selectedNode.data.label}</h3>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6 text-right" dir="rtl">
        {selectedNode.type === 'trigger' && (
          <TriggerConfig 
            config={selectedNode.data.config} 
            updateData={(newData) => onUpdateNodeData(selectedNode.id, newData)}
            allowSelf={allowSelf}
            onAllowSelfChange={onAllowSelfChange}
          />
        )}
        {selectedNode.type === 'action' && (
          <ActionConfig 
            config={selectedNode.data.config} 
            updateData={(newData) => onUpdateNodeData(selectedNode.id, newData)}
            isBotAdmin={isBotAdmin}
            isGlobalTarget={isGlobalTarget}
            targetId={targetId}
          />
        )}
        {selectedNode.type === 'condition' && (
          <ConditionConfig 
            config={selectedNode.data.config} 
            updateData={(newData) => onUpdateNodeData(selectedNode.id, newData)}
          />
        )}
      </div>

      <div className="p-4 border-t bg-muted/10">
        <Button
          variant="ghost"
          className="w-full justify-center gap-2 text-destructive hover:bg-destructive/5 hover:text-destructive rounded-xl h-11 font-bold"
          onClick={() => onDeleteNode(selectedNode.id)}
        >
          <Trash2 className="size-4" />
          מחק בלוק
        </Button>
      </div>
    </div>
  );
};
