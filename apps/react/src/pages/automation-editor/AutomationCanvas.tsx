import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ReactFlow,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  type Connection,
  type Edge,
  BackgroundVariant,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Zap, Settings, Plus } from 'lucide-react';

import { useWaStore } from '@/store/WaStore';
import { useTheme } from '@/components/providers/ThemeProvider';
import { TriggerNode, ConditionNode, ActionNode, type AutomationNode } from '@/components/automation/nodes/AutomationNodes';

import { useEditorLayout } from './hooks/useEditorLayout';
import { useAutomationPersistence } from './hooks/useAutomationPersistence';
import { useAutomationLogs } from './hooks/useAutomationLogs';
import { EditorHeader } from './components/EditorHeader';
import { EditorSidebar } from './components/EditorSidebar';
import { DebugSidebar } from './components/DebugSidebar';
import { BlockPicker } from './components/BlockPicker';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';

const nodeTypes = {
  trigger: TriggerNode,
  condition: ConditionNode,
  action: ActionNode,
};

export const AutomationCanvas = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { chats, phoneNumber } = useWaStore();

  const [nodes, setNodes, onNodesChange] = useNodesState<AutomationNode>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [selectedNodeId, setSelectedNodeId] = React.useState<string | null>(null);
  const [allowSelf, setAllowSelf] = React.useState(false);
  const [isDebugOpen, setIsDebugOpen] = React.useState(false);

  const { layoutDirection, setLayoutDirection, applyLayout } = useEditorLayout();
  const { id, automation, loadAutomation, saveAutomation, isUpdating } = useAutomationPersistence();
  const { logs, isConnected, clearLogs } = useAutomationLogs(id);

  useKeyboardShortcuts({
    onSave: () => saveAutomation(nodes, allowSelf, layoutDirection, isBotAdminInTarget),
    isSaving: isUpdating,
    onToggleDebug: () => setIsDebugOpen((prev) => !prev),
    onDeleteSelected: () => {
      if (selectedNodeId) {
        setNodes((nds) => nds.filter((n) => n.id !== selectedNodeId));
        setSelectedNodeId(null);
      }
    },
    onDeselect: () => setSelectedNodeId(null),
    onClearLogs: clearLogs,
  });

  // Initialize from automation
  React.useEffect(() => {
    if (automation) {
      loadAutomation(setNodes, setEdges);
      setAllowSelf(automation.allowSelf);
      setLayoutDirection((automation as any).metadata?.layout_direction || 'horizontal');
    }
  }, [automation, loadAutomation, setLayoutDirection]);

  // Admin Check Logic
  const isBotAdminInTarget = React.useMemo(() => {
    if (!automation?.targetId || !chats || !phoneNumber) return false;
    if (automation.targetId === 'all' || automation.targetId === 'all_groups' || automation.targetId === 'all_contacts') return true; 
    
    const chat = chats.find(c => c.id === automation.targetId);
    if (!chat || !chat.isGroup || !chat.groupMetadata) return false;
    
    const myJid = phoneNumber.includes('@') ? phoneNumber : `${phoneNumber}@c.us`;
    return chat.groupMetadata.participants?.some(p => 
      (p.id._serialized === myJid || p.id.user === phoneNumber) && p.isAdmin
    );
  }, [automation?.targetId, chats, phoneNumber]);

  const selectedNode = React.useMemo(() =>
    nodes.find(n => n.id === selectedNodeId),
    [nodes, selectedNodeId]
  );

  const onConnect = React.useCallback(
    (params: Connection) => setEdges((eds) => addEdge({ ...params, animated: true }, eds)),
    [setEdges]
  );

  const addNode = (type: 'trigger' | 'condition' | 'action') => {
    const id = `${type}_${Math.random().toString(36).substr(2, 9)}`;
    const newNode: AutomationNode = {
      id,
      type,
      position: { x: 100 + Math.random() * 200, y: 250 + (Math.random() - 0.5) * 100 },
      data: {
        label: type === 'trigger' ? 'הודעה חדשה' : type === 'condition' ? 'תנאי חדש' : 'פעולה חדשה',
        type,
        icon: type === 'trigger' ? Zap : type === 'condition' ? Settings : Plus,
        layoutDirection
      },
    };
    setNodes((nds) => [...nds, newNode]);
  };

  const updateNodeData = (nodeId: string, newData: any) => {
    setNodes(nds => nds.map(node => {
      if (node.id === nodeId) {
        const currentConfig = node.data.config || {};
        const incomingConfig = newData.config || {};
        const mergedParams = {
          ...(currentConfig.params || {}),
          ...(incomingConfig.params || {})
        };
        const mergedConfig = {
          ...currentConfig,
          ...incomingConfig,
          params: mergedParams
        };
        if (incomingConfig.content !== undefined) {
          mergedParams.content = incomingConfig.content;
        }
        return {
          ...node,
          data: {
            ...node.data,
            ...newData,
            config: mergedConfig
          }
        };
      }
      return node;
    }));
  };

  if (!automation && id !== 'new') {
    return <div className="p-8 text-center">Loading or Automation not found...</div>;
  }

  return (
    <div className="fixed inset-0 z-100 flex flex-col bg-background overflow-hidden" dir="rtl">
      <EditorHeader
        name={automation?.name}
        layoutDirection={layoutDirection}
        onLayoutChange={(dir) => applyLayout(dir, nodes, setNodes, setEdges)}
        onSave={() => saveAutomation(nodes, allowSelf, layoutDirection, isBotAdminInTarget)}
        onBack={() => navigate('/automations')}
        isSaving={isUpdating}
        isDebugOpen={isDebugOpen}
        onToggleDebug={() => setIsDebugOpen(!isDebugOpen)}
      />

      <div className="flex-1 relative bg-[#fafafa] dark:bg-[#0a0a0a] flex">
        <EditorSidebar
          selectedNode={selectedNode}
          onClose={() => setSelectedNodeId(null)}
          onUpdateNodeData={updateNodeData}
          onDeleteNode={(id) => {
            setNodes(nds => nds.filter(n => n.id !== id));
            setSelectedNodeId(null);
          }}
          allowSelf={allowSelf}
          onAllowSelfChange={setAllowSelf}
          isBotAdmin={isBotAdminInTarget}
          isGlobalTarget={automation?.targetId === 'all_groups'}
          targetId={automation?.targetId}
        />

        <div className="flex-1 h-full">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={(_, node) => setSelectedNodeId(node.id)}
            onPaneClick={() => setSelectedNodeId(null)}
            nodeTypes={nodeTypes}
            fitView
            proOptions={{ hideAttribution: true }}
            dir="rtl"
          >
            <Background 
              color={"#8696a0"} 
              variant={BackgroundVariant.Cross} 
              gap={20} 
              size={1.5} 
              bgColor={`${theme === "dark" ? "#0b141a" : "#f7f8f8"}`} 
            />
            <BlockPicker 
              onAdd={addNode} 
              hasTrigger={nodes.some(n => n.type === 'trigger')} 
            />
          </ReactFlow>
        </div>

        {isDebugOpen && (
          <DebugSidebar 
            logs={logs} 
            isConnected={isConnected} 
            onClear={clearLogs} 
            onClose={() => setIsDebugOpen(false)} 
          />
        )}
      </div>
    </div>
  );
};
