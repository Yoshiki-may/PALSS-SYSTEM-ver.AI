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
    const directionRepId = params.directionRepId?.trim();
    if (!directionRepId) {
      throw new Error('DB: to_direction_rep_id NOT NULL');
    }
    return this.repo.createDirectionChangeRequest({
      ...params,
      directionRepId,
    });
  }
}

export class ApproveDirectionChangeUsecase {
  constructor(private repo: ClientsRepo) {}

  async execute(params: { requestId: string; actorId: string }): Promise<void> {
    await this.repo.approveDirectionChangeRequest(params);
  }
}

export class RejectDirectionChangeUsecase {
  constructor(private repo: ClientsRepo) {}

  async execute(params: { requestId: string; actorId: string }): Promise<void> {
    await this.repo.rejectDirectionChangeRequest(params);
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
