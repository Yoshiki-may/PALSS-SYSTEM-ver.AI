// User Usecases Hook
// Clean Architecture: Adapters Layer - Controllers
// 依存: Application層（Usecases）とMain層（DI）
// RM-021: CP2_SCHEMA_LINKAGE

import { useCallback, useMemo } from 'react';
import type { IUserUsecase } from '../../application/usecases/UserUsecase';
import type { ActorId } from '../../../../shared/domain/types/actor';
import { getUserUsecase } from '../../../../main/di/userContainer';

/**
 * User Usecases Hook
 * 
 * UIコンポーネントから使いやすいReact Hook
 * - DI Containerから取得したUsecaseを提供
 * - useCallbackでメモ化し、再レンダリングを最小化
 * 
 * 使い方:
 * ```tsx
 * const { linkUserToClient } = useUserUsecases();
 * 
 * // Client roleユーザーをクライアントにリンク
 * await linkUserToClient({
 *   userId: 'user-123',
 *   linkedClientId: 'client-456',
 *   actorId: 'user:admin-01',
 * });
 * ```
 */
export function useUserUsecases() {
  // DIコンテナからUsecaseを取得（シングルトン）
  const usecase: IUserUsecase = useMemo(() => getUserUsecase(), []);

  // Client roleユーザーをクライアントにリンク
  const linkUserToClient = useCallback(
    async (params: {
      userId: string;
      linkedClientId: string | null;
      actorId: ActorId;
    }) => {
      await usecase.linkUserToClient(params);
    },
    [usecase]
  );

  return {
    linkUserToClient,
  };
}
