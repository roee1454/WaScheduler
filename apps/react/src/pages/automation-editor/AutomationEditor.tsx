import { ReactFlowProvider } from '@xyflow/react';
import { AutomationCanvas } from './AutomationCanvas';

export const AutomationEditor = () => (
  <ReactFlowProvider>
    <AutomationCanvas />
  </ReactFlowProvider>
);
