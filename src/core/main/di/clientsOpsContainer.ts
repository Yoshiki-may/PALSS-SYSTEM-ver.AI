// Client Ops DI Container (Mode B)

import { getClientsRepo } from '../../repos/clients';
import {
  AssignDirectionDirectUsecase,
  RequestDirectionChangeUsecase,
  ApproveDirectionChangeUsecase,
  AssignEditorCreatorUsecase,
} from '../../modules/clients/application/usecases/ClientOpsUsecases';

class ClientsOpsContainer {
  private assignDirectionDirect: AssignDirectionDirectUsecase | null = null;
  private requestDirectionChange: RequestDirectionChangeUsecase | null = null;
  private approveDirectionChange: ApproveDirectionChangeUsecase | null = null;
  private assignEditorCreator: AssignEditorCreatorUsecase | null = null;

  getAssignDirectionDirectUsecase(): AssignDirectionDirectUsecase {
    if (!this.assignDirectionDirect) {
      this.assignDirectionDirect = new AssignDirectionDirectUsecase(getClientsRepo());
    }
    return this.assignDirectionDirect;
  }

  getRequestDirectionChangeUsecase(): RequestDirectionChangeUsecase {
    if (!this.requestDirectionChange) {
      this.requestDirectionChange = new RequestDirectionChangeUsecase(getClientsRepo());
    }
    return this.requestDirectionChange;
  }

  getApproveDirectionChangeUsecase(): ApproveDirectionChangeUsecase {
    if (!this.approveDirectionChange) {
      this.approveDirectionChange = new ApproveDirectionChangeUsecase(getClientsRepo());
    }
    return this.approveDirectionChange;
  }

  getAssignEditorCreatorUsecase(): AssignEditorCreatorUsecase {
    if (!this.assignEditorCreator) {
      this.assignEditorCreator = new AssignEditorCreatorUsecase(getClientsRepo());
    }
    return this.assignEditorCreator;
  }
}

const clientsOpsContainer = new ClientsOpsContainer();

export function getAssignDirectionDirectUsecase(): AssignDirectionDirectUsecase {
  return clientsOpsContainer.getAssignDirectionDirectUsecase();
}

export function getRequestDirectionChangeUsecase(): RequestDirectionChangeUsecase {
  return clientsOpsContainer.getRequestDirectionChangeUsecase();
}

export function getApproveDirectionChangeUsecase(): ApproveDirectionChangeUsecase {
  return clientsOpsContainer.getApproveDirectionChangeUsecase();
}

export function getAssignEditorCreatorUsecase(): AssignEditorCreatorUsecase {
  return clientsOpsContainer.getAssignEditorCreatorUsecase();
}
