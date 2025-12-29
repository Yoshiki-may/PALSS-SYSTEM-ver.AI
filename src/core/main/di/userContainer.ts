// User DI Container
// Clean Architecture: Main Layer - Dependency Injection
// RM-021: CP2_SCHEMA_LINKAGE

import { UserUsecase } from '../../modules/users/application/usecases/UserUsecase';
import { UserRepository } from '../../modules/users/infrastructure/repositories/UserRepository';

// Singleton instances
let userUsecaseInstance: UserUsecase | null = null;

/**
 * Get User Usecase instance (singleton)
 * 
 * DI Container Pattern:
 * - 具象クラスのインスタンス化はここだけ
 * - UIレイヤーはこの関数経由でUsecaseを取得
 * - テスト時はモックに差し替え可能
 */
export function getUserUsecase(): UserUsecase {
  if (!userUsecaseInstance) {
    const userRepo = new UserRepository();
    userUsecaseInstance = new UserUsecase(userRepo);
  }
  return userUsecaseInstance;
}

/**
 * Reset singleton (for testing)
 */
export function resetUserUsecaseContainer(): void {
  userUsecaseInstance = null;
}
