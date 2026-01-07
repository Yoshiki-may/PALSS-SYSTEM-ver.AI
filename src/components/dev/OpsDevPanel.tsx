import { useEffect, useMemo, useState } from 'react';
import { getClientsRepo } from '../../core/main/di/appContainer';
import type { DirectionChangeRequest, VisibleClient } from '../../core/repos/clients/ClientsRepo';
import { getCurrentUserSSOT } from '../../core/auth/getCurrentUserSSOT';
import { getAllTeamMembers, getCurrentUser } from '../../utils/mockDatabase';
import type { User } from '../../utils/mockDatabase';
import { MEMBER_ROLE } from '../../core/shared/domain/constants/memberRole';
import { useClientOpsUsecases } from '../../core/modules/clients/adapters/controllers/useClientOpsUsecases';
import { CLIENT_EVENT_TYPE } from '../../core/modules/clients/domain/constants/status';

const shouldShowOpsPanel = (role: string | null): boolean => {
  const params = new URLSearchParams(window.location.search);
  const debugEnabled = import.meta.env.DEV || params.get('debug') === '1';
  return debugEnabled && role === MEMBER_ROLE.SUPPORT;
};

export function OpsDevPanel() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentUserSSOT, setCurrentUserSSOT] = useState<{
    authUid: string;
    email: string | null;
    orgId: string | null;
    role: string | null;
  } | null>(null);
  const [visibleClients, setVisibleClients] = useState<VisibleClient[]>([]);
  const [pendingRequests, setPendingRequests] = useState<DirectionChangeRequest[]>([]);
  const [teamMembers, setTeamMembers] = useState<User[]>([]);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [selectedDirectionId, setSelectedDirectionId] = useState('');
  const [selectedEditorId, setSelectedEditorId] = useState('');
  const [selectedCreatorId, setSelectedCreatorId] = useState('');
  const [lastError, setLastError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const {
    assignDirectionDirect,
    requestDirectionChange,
    approveDirectionChange,
    rejectDirectionChange,
    assignEditorCreator,
  } = useClientOpsUsecases();

  useEffect(() => {
    let active = true;
    setCurrentUser(getCurrentUser());
    getCurrentUserSSOT().then((result) => {
      if (!active) return;
      if (result) {
        setCurrentUserSSOT(result);
      }
    });
    setTeamMembers(getAllTeamMembers());
    return () => {
      active = false;
    };
  }, []);

  const effectiveRole = currentUserSSOT?.role ?? currentUser?.role ?? null;
  const isVisible = shouldShowOpsPanel(effectiveRole);

  const actorId = currentUserSSOT?.authUid ?? currentUser?.id ?? null;

  const clientsById = useMemo(() => {
    return new Map(visibleClients.map((client) => [client.id, client]));
  }, [visibleClients]);

  const directionMembers = useMemo(
    () => teamMembers.filter((member) => member.role === MEMBER_ROLE.DIRECTION),
    [teamMembers]
  );

  const editorMembers = useMemo(
    () => teamMembers.filter((member) => member.role === MEMBER_ROLE.EDITOR),
    [teamMembers]
  );

  const creatorMembers = useMemo(
    () => teamMembers.filter((member) => member.role === MEMBER_ROLE.CREATOR),
    [teamMembers]
  );

  const refresh = async () => {
    if (!isVisible) return;
    try {
      const repo = getClientsRepo();
      const [clients, requests] = await Promise.all([
        repo.fetchVisibleClients(),
        repo.listPendingDirectionChangeRequests(),
      ]);
      setVisibleClients(clients);
      setPendingRequests(requests);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setLastError(message);
    }
  };

  useEffect(() => {
    refresh();
  }, [isVisible]);

  if (!isVisible) return null;

  const selectedClient = selectedClientId ? clientsById.get(selectedClientId) : undefined;
  const changeCount = selectedClient?.directionChangeCount ?? 0;
  const canDirectAssign = changeCount < 1;

  const handleDirectionAssign = async () => {
    if (!actorId) {
      setLastError('actorIdが取得できません');
      return;
    }
    if (!selectedClientId) {
      setLastError('クライアントを選択してください');
      return;
    }
    setIsBusy(true);
    setLastError(null);
    try {
      if (canDirectAssign) {
        await assignDirectionDirect({
          clientId: selectedClientId,
          directionRepId: selectedDirectionId || null,
          actorId,
        });
      } else {
        await requestDirectionChange({
          clientId: selectedClientId,
          directionRepId: selectedDirectionId || null,
          actorId,
        });
      }
      await refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setLastError(message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleAssignEditorCreator = async () => {
    if (!actorId) {
      setLastError('actorIdが取得できません');
      return;
    }
    if (!selectedClientId) {
      setLastError('クライアントを選択してください');
      return;
    }
    setIsBusy(true);
    setLastError(null);
    try {
      await assignEditorCreator({
        clientId: selectedClientId,
        editorRepId: selectedEditorId || null,
        creatorRepId: selectedCreatorId || null,
        actorId,
      });
      await refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setLastError(message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleDecision = async (requestId: string, decision: 'approved' | 'rejected') => {
    if (!actorId) {
      setLastError('actorIdが取得できません');
      return;
    }
    setIsBusy(true);
    setLastError(null);
    try {
      if (decision === 'approved') {
        await approveDirectionChange({ requestId, actorId });
      } else {
        await rejectDirectionChange({ requestId, actorId });
      }
      await refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setLastError(message);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="bg-card border border-border rounded-xl p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-card-foreground">Ops/Dev Panel</h3>
        <span className="text-xs text-muted-foreground">Support限定</span>
      </div>

      <div className="text-xs text-muted-foreground space-y-1">
        <div>authUid: {currentUserSSOT?.authUid ?? currentUser?.id ?? '-'}</div>
        <div>email: {currentUserSSOT?.email ?? currentUser?.email ?? '-'}</div>
        <div>role: {effectiveRole ?? '-'}</div>
        <div>orgId: {currentUserSSOT?.orgId ?? currentUser?.orgId ?? '-'}</div>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
        <div>visibleClients: {visibleClients.length}</div>
        <div>pendingRequests: {pendingRequests.length}</div>
      </div>

      {lastError && (
        <div className="text-xs text-destructive">lastError: {lastError}</div>
      )}

      <div className="space-y-3">
        <div className="text-xs font-semibold text-foreground">Sales: Direction変更</div>
        <div className="text-xs text-muted-foreground">
          event: {CLIENT_EVENT_TYPE.DIRECTION_OWNER_CHANGED}
        </div>
        <div className="grid grid-cols-1 gap-2">
          <select
            value={selectedClientId}
            onChange={(e) => setSelectedClientId(e.target.value)}
            className="w-full px-2 py-1 text-xs border border-input bg-background rounded-md"
          >
            <option value="">クライアント選択</option>
            {visibleClients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </select>
          <select
            value={selectedDirectionId}
            onChange={(e) => setSelectedDirectionId(e.target.value)}
            className="w-full px-2 py-1 text-xs border border-input bg-background rounded-md"
          >
            <option value="">Direction選択</option>
            {directionMembers.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>direction_change_count: {changeCount}</span>
          <button
            onClick={handleDirectionAssign}
            disabled={isBusy}
            className="px-3 py-1 rounded-md bg-primary text-primary-foreground text-xs disabled:opacity-50"
          >
            {canDirectAssign ? 'Direct Assign' : 'Request Change'}
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <div className="text-xs font-semibold text-foreground">Support: 承認</div>
        {pendingRequests.length === 0 ? (
          <div className="text-xs text-muted-foreground">pendingなし</div>
        ) : (
          <div className="space-y-2">
            {pendingRequests.map((request) => (
              <div key={request.id} className="border border-border rounded-md p-2 text-xs space-y-1">
                <div>client: {clientsById.get(request.clientId)?.name ?? request.clientId}</div>
                <div>to: {request.requestedDirectionRepId ?? '-'}</div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleDecision(request.id, 'approved')}
                    disabled={isBusy}
                    className="px-2 py-1 rounded-md bg-emerald-500 text-white text-xs disabled:opacity-50"
                  >
                    approve
                  </button>
                  <button
                    onClick={() => handleDecision(request.id, 'rejected')}
                    disabled={isBusy}
                    className="px-2 py-1 rounded-md bg-destructive text-white text-xs disabled:opacity-50"
                  >
                    reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-3">
        <div className="text-xs font-semibold text-foreground">Direction: Editor/Creatorアサイン</div>
        <div className="grid grid-cols-1 gap-2">
          <select
            value={selectedEditorId}
            onChange={(e) => setSelectedEditorId(e.target.value)}
            className="w-full px-2 py-1 text-xs border border-input bg-background rounded-md"
          >
            <option value="">Editor選択</option>
            {editorMembers.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </select>
          <select
            value={selectedCreatorId}
            onChange={(e) => setSelectedCreatorId(e.target.value)}
            className="w-full px-2 py-1 text-xs border border-input bg-background rounded-md"
          >
            <option value="">Creator選択</option>
            {creatorMembers.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </select>
          <button
            onClick={handleAssignEditorCreator}
            disabled={isBusy}
            className="px-3 py-1 rounded-md bg-primary text-primary-foreground text-xs disabled:opacity-50"
          >
            Assign Editor/Creator
          </button>
        </div>
      </div>
    </div>
  );
}
