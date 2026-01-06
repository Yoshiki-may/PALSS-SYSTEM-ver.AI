// Client Ops Usecases (Mode B)
// Clean Architecture: Application Layer - Use Cases

import type { ClientsRepo, DirectionChangeRequest } from '../../../../repos/clients/ClientsRepo';

export class AssignDirectionDirectUsecase {
  constructor(private repo: ClientsRepo) {}

  async execute(params: {
    clientId: string;
    directionRepId: string | null;
    actorId: string;
  }): Promise<void> {
    await this.repo.assignDirectionDirect(params);
  }
}

export class RequestDirectionChangeUsecase {
  constructor(private repo: ClientsRepo) {}

  async execute(params: {
    clientId: string;
    directionRepId: string | null;
    actorId: string;
  }): Promise<DirectionChangeRequest> {
    return this.repo.requestDirectionChange(params);
  }
}

export class ApproveDirectionChangeUsecase {
  constructor(private repo: ClientsRepo) {}

  async execute(params: {
    requestId: string;
    decision: 'approved' | 'rejected';
    actorId: string;
  }): Promise<void> {
    await this.repo.decideDirectionChangeRequest(params);
  }
}

export class AssignEditorCreatorUsecase {
  constructor(private repo: ClientsRepo) {}

  async execute(params: {
    clientId: string;
    editorRepId?: string | null;
    creatorRepId?: string | null;
    actorId: string;
  }): Promise<void> {
    await this.repo.assignEditorCreator(params);
  }
}
