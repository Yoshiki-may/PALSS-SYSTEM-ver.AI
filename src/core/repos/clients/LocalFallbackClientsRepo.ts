// Local fallback Clients Repo (Mock/LocalStorage)

import { storage, STORAGE_KEYS } from '../../infrastructure/persistence/localStorage/storage';
import { assertNotSupabaseMode } from '../../guards/assertDataMode';
import type { ClientsRepo, DirectionChangeRequest, VisibleClient } from './ClientsRepo';

const REQUESTS_KEY = 'palss_direction_change_requests';

const mapStoredClient = (client: Record<string, any>): VisibleClient => {
  return {
    id: client.id,
    orgId: client.orgId ?? null,
    name: client.name ?? '',
    stage: client.stage ?? null,
    contractStatus: client.contractStatus ?? client.stage ?? null,
    salesRepId: client.salesRepId ?? null,
    directionRepId: client.directionRepId ?? null,
    editorRepId: client.editorRepId ?? null,
    creatorRepId: client.creatorRepId ?? null,
    supportRepId: client.supportRepId ?? null,
    directionChangeCount: client.directionChangeCount ?? null,
    createdAt: client.createdAt ?? null,
    updatedAt: client.updatedAt ?? null,
  };
};

export class LocalFallbackClientsRepo implements ClientsRepo {
  async fetchVisibleClients(): Promise<VisibleClient[]> {
    assertNotSupabaseMode('fetchVisibleClients (local)');
    const clients = storage.get<Record<string, any>[]>(STORAGE_KEYS.CLIENTS) || [];
    return clients.map(mapStoredClient);
  }

  async assignDirectionDirect(params: {
    clientId: string;
    directionRepId: string | null;
    actorId: string;
  }): Promise<void> {
    assertNotSupabaseMode('assignDirectionDirect (local)');
    const clients = storage.get<Record<string, any>[]>(STORAGE_KEYS.CLIENTS) || [];
    const idx = clients.findIndex((client) => client.id === params.clientId);
    if (idx === -1) return;
    clients[idx] = {
      ...clients[idx],
      directionRepId: params.directionRepId,
      updatedAt: new Date().toISOString(),
    };
    storage.set(STORAGE_KEYS.CLIENTS, clients);
  }

  async assignEditorCreator(params: {
    clientId: string;
    editorRepId?: string | null;
    creatorRepId?: string | null;
    actorId: string;
  }): Promise<void> {
    assertNotSupabaseMode('assignEditorCreator (local)');
    const clients = storage.get<Record<string, any>[]>(STORAGE_KEYS.CLIENTS) || [];
    const idx = clients.findIndex((client) => client.id === params.clientId);
    if (idx === -1) return;
    const updates: Record<string, any> = { updatedAt: new Date().toISOString() };
    if (params.editorRepId !== undefined) updates.editorRepId = params.editorRepId;
    if (params.creatorRepId !== undefined) updates.creatorRepId = params.creatorRepId;
    clients[idx] = { ...clients[idx], ...updates };
    storage.set(STORAGE_KEYS.CLIENTS, clients);
  }

  async createDirectionChangeRequest(params: {
    clientId: string;
    directionRepId: string | null;
    actorId: string;
  }): Promise<DirectionChangeRequest> {
    assertNotSupabaseMode('requestDirectionChange (local)');
    const requests = storage.get<DirectionChangeRequest[]>(REQUESTS_KEY) || [];
    const request: DirectionChangeRequest = {
      id: crypto.randomUUID(),
      clientId: params.clientId,
      requestedDirectionRepId: params.directionRepId,
      toDirectionRepId: params.directionRepId,
      fromDirectionRepId: null,
      status: 'pending',
      requestedBy: params.actorId,
      createdAt: new Date().toISOString(),
      decidedAt: null,
    };
    requests.push(request);
    storage.set(REQUESTS_KEY, requests);
    return request;
  }

  async listPendingDirectionChangeRequests(): Promise<DirectionChangeRequest[]> {
    assertNotSupabaseMode('listPendingDirectionChangeRequests (local)');
    const requests = storage.get<DirectionChangeRequest[]>(REQUESTS_KEY) || [];
    return requests.filter((request) => request.status === 'pending');
  }

  async approveDirectionChangeRequest(params: { requestId: string; actorId: string }): Promise<void> {
    assertNotSupabaseMode('approveDirectionChangeRequest (local)');
    const requests = storage.get<DirectionChangeRequest[]>(REQUESTS_KEY) || [];
    const idx = requests.findIndex((request) => request.id === params.requestId);
    if (idx === -1) return;
    requests[idx] = {
      ...requests[idx],
      status: 'approved',
      approvedBy: params.actorId,
      decidedBy: params.actorId,
      decidedAt: new Date().toISOString(),
    };
    storage.set(REQUESTS_KEY, requests);
  }

  async rejectDirectionChangeRequest(params: { requestId: string; actorId: string }): Promise<void> {
    assertNotSupabaseMode('rejectDirectionChangeRequest (local)');
    const requests = storage.get<DirectionChangeRequest[]>(REQUESTS_KEY) || [];
    const idx = requests.findIndex((request) => request.id === params.requestId);
    if (idx === -1) return;
    requests[idx] = {
      ...requests[idx],
      status: 'rejected',
      approvedBy: params.actorId,
      decidedBy: params.actorId,
      decidedAt: new Date().toISOString(),
    };
    storage.set(REQUESTS_KEY, requests);
  }
}
