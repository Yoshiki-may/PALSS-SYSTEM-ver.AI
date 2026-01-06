// ClientsRepo (Port)
// Clean Architecture: Application Layer - Ports

export interface VisibleClient {
  id: string;
  orgId?: string | null;
  name: string;
  stage?: string | null;
  contractStatus?: string | null;
  salesRepId?: string | null;
  directionRepId?: string | null;
  editorRepId?: string | null;
  creatorRepId?: string | null;
  supportRepId?: string | null;
  directionChangeCount?: number | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface DirectionChangeRequest {
  id: string;
  clientId: string;
  requestedDirectionRepId: string | null;
  status: 'pending' | 'approved' | 'rejected';
  requestedBy?: string | null;
  decidedBy?: string | null;
  createdAt?: string | null;
  decidedAt?: string | null;
}

export interface ClientsRepo {
  fetchVisibleClients(): Promise<VisibleClient[]>;
  assignDirectionDirect(params: {
    clientId: string;
    directionRepId: string | null;
    actorId: string;
  }): Promise<void>;
  assignEditorCreator(params: {
    clientId: string;
    editorRepId?: string | null;
    creatorRepId?: string | null;
    actorId: string;
  }): Promise<void>;
  requestDirectionChange(params: {
    clientId: string;
    directionRepId: string | null;
    actorId: string;
  }): Promise<DirectionChangeRequest>;
  listPendingDirectionChangeRequests(): Promise<DirectionChangeRequest[]>;
  decideDirectionChangeRequest(params: {
    requestId: string;
    decision: 'approved' | 'rejected';
    actorId: string;
  }): Promise<void>;
}
