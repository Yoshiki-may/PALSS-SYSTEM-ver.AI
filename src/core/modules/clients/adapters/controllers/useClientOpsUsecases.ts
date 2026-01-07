// Client Ops Usecases Hook (Mode B)
// Clean Architecture: Adapters Layer - Controllers

import { useCallback, useMemo } from 'react';
import {
  getAssignDirectionDirectUsecase,
  getRequestDirectionChangeUsecase,
  getApproveDirectionChangeUsecase,
  getRejectDirectionChangeUsecase,
  getAssignEditorCreatorUsecase,
} from '../../../../main/di/clientsOpsContainer';

export function useClientOpsUsecases() {
  const assignDirectionDirectUsecase = useMemo(() => getAssignDirectionDirectUsecase(), []);
  const requestDirectionChangeUsecase = useMemo(() => getRequestDirectionChangeUsecase(), []);
  const approveDirectionChangeUsecase = useMemo(() => getApproveDirectionChangeUsecase(), []);
  const rejectDirectionChangeUsecase = useMemo(() => getRejectDirectionChangeUsecase(), []);
  const assignEditorCreatorUsecase = useMemo(() => getAssignEditorCreatorUsecase(), []);

  const assignDirectionDirect = useCallback(
    async (params: { clientId: string; directionRepId: string | null; actorId: string }) => {
      await assignDirectionDirectUsecase.execute(params);
    },
    [assignDirectionDirectUsecase]
  );

  const requestDirectionChange = useCallback(
    async (params: { clientId: string; directionRepId: string | null; actorId: string }) => {
      return await requestDirectionChangeUsecase.execute(params);
    },
    [requestDirectionChangeUsecase]
  );

  const approveDirectionChange = useCallback(
    async (params: { requestId: string; actorId: string }) => {
      await approveDirectionChangeUsecase.execute(params);
    },
    [approveDirectionChangeUsecase]
  );

  const rejectDirectionChange = useCallback(
    async (params: { requestId: string; actorId: string }) => {
      await rejectDirectionChangeUsecase.execute(params);
    },
    [rejectDirectionChangeUsecase]
  );

  const assignEditorCreator = useCallback(
    async (params: { clientId: string; editorRepId?: string | null; creatorRepId?: string | null; actorId: string }) => {
      await assignEditorCreatorUsecase.execute(params);
    },
    [assignEditorCreatorUsecase]
  );

  return {
    assignDirectionDirect,
    requestDirectionChange,
    approveDirectionChange,
    rejectDirectionChange,
    assignEditorCreator,
  };
}
