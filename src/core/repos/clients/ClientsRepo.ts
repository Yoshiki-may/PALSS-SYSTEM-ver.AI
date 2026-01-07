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
  orgId?: string | null;
  requestedBy?: string | null;
  fromDirectionRepId?: string | null;
  toDirectionRepId?: string | null;
  requestedDirectionRepId: string | null;
  status: 'pending' | 'approved' | 'rejected';
  approvedBy?: string | null;
  /** @deprecated use approvedBy */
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
  createDirectionChangeRequest(params: {
    clientId: string;
    directionRepId: string | null;
    actorId: string;
  }): Promise<DirectionChangeRequest>;
  listPendingDirectionChangeRequests(): Promise<DirectionChangeRequest[]>;
  approveDirectionChangeRequest(params: {
    requestId: string;
    actorId: string;
  }): Promise<void>;
  rejectDirectionChangeRequest(params: {
    requestId: string;
    actorId: string;
  }): Promise<void>;
}
