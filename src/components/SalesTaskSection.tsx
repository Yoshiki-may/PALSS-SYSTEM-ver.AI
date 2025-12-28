import { SalesTaskManager } from './SalesTaskManager';

interface SalesTaskSectionProps {
  clientId: string;
  clientName: string;
  pipelineStage: string;
  canEdit: boolean;
}

export function SalesTaskSection({
  clientId,
  clientName,
  pipelineStage,
  canEdit
}: SalesTaskSectionProps) {
  return (
    <SalesTaskManager
      clientId={clientId}
      clientName={clientName}
      pipelineStage={pipelineStage}
      canEdit={canEdit}
    />
  );
}
