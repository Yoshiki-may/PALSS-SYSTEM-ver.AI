// Usecase Factory
// Phase: SSOT Phase A - Event Sourcing

import { ClientUsecase, type IClientUsecase } from './clientUsecase';
import { getClientRepository, getClientEventRepository } from '../repositories';

/**
 * ClientUsecase Singleton Instance
 */
let clientUsecaseInstance: IClientUsecase | null = null;

/**
 * ClientUsecaseを取得（シングルトン）
 */
export function getClientUsecase(): IClientUsecase {
  if (!clientUsecaseInstance) {
    const clientRepo = getClientRepository();
    const eventRepo = getClientEventRepository();
    clientUsecaseInstance = new ClientUsecase(clientRepo, eventRepo);
  }
  return clientUsecaseInstance;
}

/**
 * Usecaseインスタンスをリセット（テスト用）
 */
export function resetUsecases(): void {
  clientUsecaseInstance = null;
}
