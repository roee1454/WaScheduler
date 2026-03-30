import * as React from 'react';
import { useUpdateNodeInternals, type Edge } from '@xyflow/react';
import { type AutomationNode } from '@/components/automation/nodes/AutomationNodes';

export const useEditorLayout = () => {
  const [layoutDirection, setLayoutDirection] = React.useState<'horizontal' | 'vertical'>('horizontal');
  const updateNodeInternals = useUpdateNodeInternals();

  const applyLayout = React.useCallback((
    direction: 'horizontal' | 'vertical', 
    currentNodes: AutomationNode[],
    setNodes: (nds: AutomationNode[]) => void,
    setEdges: (eds: Edge[]) => void
  ) => {
    const NODE_WIDTH = 260;
    const NODE_HEIGHT = 160;
    const GAP = 80;

    // Sort: trigger -> conditions (by index) -> actions (by index)
    const order = (n: AutomationNode) => {
      if (n.type === 'trigger') return 0;
      const match = n.id.match(/(\d+)$/);
      const idx = match ? parseInt(match[1]) : 0;
      if (n.type === 'condition') return 1 + idx;
      if (n.type === 'action') return 1000 + idx;
      return 9999;
    };
    const sorted = [...currentNodes].sort((a, b) => order(a) - order(b));

    const total = sorted.length;
    const positioned = sorted.map((n, i) => ({
      ...n,
      data: { ...n.data, layoutDirection: direction },
      position: direction === 'horizontal'
        // RTL: trigger is rightmost, actions are leftmost
        ? { x: (total - 1 - i) * (NODE_WIDTH + GAP), y: 200 }
        : { x: 300, y: i * (NODE_HEIGHT + GAP) },
    }));

    const newEdges = sorted.slice(0, -1).map((src, i) => ({
      id: `e_auto_${i}`,
      source: src.id,
      target: sorted[i + 1].id,
      animated: true,
    }));

    setNodes(positioned);
    setEdges(newEdges);
    setLayoutDirection(direction);
    
    setTimeout(() => {
      positioned.forEach(n => updateNodeInternals(n.id));
    }, 50);
  }, [updateNodeInternals]);

  return {
    layoutDirection,
    setLayoutDirection,
    applyLayout
  };
};
