import * as React from 'react';
import { useParams } from 'react-router-dom';
import { useAutomations, useUpdateAutomation } from '@/hooks/useAutomations';
import { type AutomationNode } from '@/components/automation/nodes/AutomationNodes';
import { type IAutomation } from '@scheduler/types';
import { TRIGGER_MAP, CONDITION_MAP, ACTION_MAP } from '@/lib/automation-metadata';
import { Zap, Settings, Plus } from 'lucide-react';
import { type Edge } from '@xyflow/react';

export const useAutomationPersistence = () => {
  const { id } = useParams();
  const { data: automations } = useAutomations();
  const updateMutation = useUpdateAutomation();
  const lastBuiltAutomationId = React.useRef<string | null>(null);

  const automation = React.useMemo(() =>
    (automations as any)?.find((a: any) => a.id === id) as IAutomation | undefined,
    [automations, id]
  );

  const loadAutomation = React.useCallback((
    setNodes: (nds: AutomationNode[]) => void,
    setEdges: (eds: Edge[]) => void
  ) => {
    if (!automation) return;
    if (lastBuiltAutomationId.current === automation.id) return;
    lastBuiltAutomationId.current = automation.id;

    const dir: 'horizontal' | 'vertical' = (automation as any).metadata?.layout_direction || 'horizontal';
    const initialNodes: AutomationNode[] = [];
    const initialEdges: Edge[] = [];
    const positions = (automation as any).metadata?.canvas_state?.positions || {};

    // 1. Trigger Node
    initialNodes.push({
      id: 'trigger',
      type: 'trigger',
      position: positions['trigger'] || { x: 800, y: 250 },
      data: {
        label: TRIGGER_MAP[automation.trigger.type]?.label || automation.trigger.type,
        type: 'trigger',
        icon: TRIGGER_MAP[automation.trigger.type]?.icon || Zap,
        config: automation.trigger,
        layoutDirection: dir,
      },
    });

    // 2. Condition Nodes
    automation.conditions?.forEach((cond, idx) => {
      const condId = `condition_${idx}`;
      const isH = dir === 'horizontal';
      initialNodes.push({
        id: condId,
        type: 'condition',
        position: positions[condId] || { x: isH ? 800 - (idx + 1) * 350 : 250, y: isH ? 250 : 200 + idx * 250 },
        data: {
          label: CONDITION_MAP[cond.type]?.label || cond.type,
          type: 'condition',
          icon: CONDITION_MAP[cond.type]?.icon || Settings,
          config: cond,
          layoutDirection: dir,
        },
      });
      const cSrc = idx === 0 ? 'trigger' : `condition_${idx - 1}`;
      initialEdges.push({ id: `e_${cSrc}_${condId}`, source: cSrc, target: condId, animated: true });
    });

    // 3. Action Nodes
    automation.actions?.forEach((act, idx) => {
      const actId = `action_${idx}`;
      const isH = dir === 'horizontal';
      const condCount = automation.conditions?.length || 0;
      initialNodes.push({
        id: actId,
        type: 'action',
        position: positions[actId] || { x: isH ? 800 - (condCount + idx + 1) * 350 : 250, y: isH ? 250 : 500 + (condCount + idx) * 250 },
        data: {
          label: ACTION_MAP[act.type]?.label || act.type,
          type: 'action',
          icon: ACTION_MAP[act.type]?.icon || Plus,
          config: act,
          layoutDirection: dir,
        },
      });
      const aSrc = automation.conditions?.length ? `condition_${automation.conditions.length - 1}` : 'trigger';
      if (idx === 0) {
        initialEdges.push({ id: `e_${aSrc}_${actId}`, source: aSrc, target: actId, animated: true });
      } else {
        initialEdges.push({ id: `e_action_${idx - 1}_${actId}`, source: `action_${idx - 1}`, target: actId, animated: true });
      }
    });

    setNodes(initialNodes);
    setEdges(initialEdges);
  }, [automation]);

  const saveAutomation = React.useCallback(async (
    nodes: AutomationNode[],
    allowSelf: boolean,
    layoutDirection: 'horizontal' | 'vertical',
    isBotAdmin: boolean
  ) => {
    if (!automation) return;

    const triggerNode = nodes.find(n => n.type === 'trigger');
    const conditionNodes = nodes.filter(n => n.type === 'condition');
    const actionNodes = nodes.filter(n => n.type === 'action');

    const positions: Record<string, { x: number, y: number }> = {};
    nodes.forEach(n => {
      positions[n.id] = n.position;
    });

    const updatedData = {
      ...automation,
      allowSelf,
      trigger: triggerNode?.data.config || automation.trigger,
      conditions: conditionNodes.map(n => n.data.config).filter(Boolean),
      actions: actionNodes.map(n => n.data.config).filter(Boolean),
      metadata: {
        ...(automation as any).metadata,
        is_admin_check: isBotAdmin,
        layout_direction: layoutDirection,
        canvas_state: {
          positions
        }
      }
    };

    return updateMutation.mutateAsync({ id: automation.id, data: updatedData });
  }, [automation, updateMutation]);

  return {
    id,
    automation,
    loadAutomation,
    saveAutomation,
    isUpdating: updateMutation.isPending
  };
};
