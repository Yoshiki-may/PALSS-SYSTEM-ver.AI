// Client Usecases Hook
// Clean Architecture: Adapters Layer - Controllers
// 依存: Application層（Usecases）とMain層（DI Container）
// SSOT/SEI仕様完全準拠版

import { useCallback, useMemo } from 'react';
import type { IClientUsecase } from '../../application/usecases/ClientUsecase';
import type { ActorId } from '../../../../shared/domain/types/actor';
import { getClientUsecase } from '../../../../main/di/container';

/**
 * Client Usecases Hook
 * 
 * UIコンポーネントから使いやすいReact Hook
 * - DI Containerから取得したUsecaseを提供
 * - useCallbackでメモ化し、再レンダリングを最小化
 * 
 * SSOT/SEI準拠:
 * - 全ての書き込みはUsecase経由
 * - kebab値はSSO定数から参照
 * 
 * 使い方:
 * ```tsx
 * const { transitionStage, createClient } = useClientUsecases();
 * 
 * // Stage変更
 * await transitionStage({
 *   clientId: 'client-1',
 *   nextStage: CLIENT_STAGE.PROPOSAL,
 *   actorId: 'user:sales-01',
 * });
 * ```
 */
export function useClientUsecases() {
  // DIコンテナからUsecaseを取得（シングルトン）
  const usecase: IClientUsecase = useMemo(() => getClientUsecase(), []);

  // Stage遷移
  const transitionStage = useCallback(
    async (params: {
      clientId: string;
      nextStage: string;
      actorId: ActorId;
      notes?: string;
    }) => {
      await usecase.transitionStage(params);
    },
    [usecase]
  );

  // 営業担当者変更
  const setSalesOwner = useCallback(
    async (params: {
      clientId: string;
      salesRepId: string | null;
      actorId: ActorId;
    }) => {
      await usecase.setSalesOwner(params);
    },
    [usecase]
  );

  // ディレクション担当者変更
  const setDirectionOwner = useCallback(
    async (params: {
      clientId: string;
      directionRepId: string | null;
      actorId: ActorId;
    }) => {
      await usecase.setDirectionOwner(params);
    },
    [usecase]
  );

  // サポート担当者変更（RM-020: CP2_SCHEMA_LINKAGE）
  const setSupportOwner = useCallback(
    async (params: {
      clientId: string;
      supportRepId: string | null;
      actorId: ActorId;
    }) => {
      await usecase.setSupportOwner(params);
    },
    [usecase]
  );
  
  // AI URL発行イベント記録
  const recordAiUrlIssued = useCallback(
    async (params: {
      clientId: string;
      aiUrl: string;
      aiUrlExpiresAt: string;
      actorId: ActorId;
      notes?: string;
    }) => {
      await usecase.recordAiUrlIssued(params);
    },
    [usecase]
  );
  
  // 提案資料準備完了イベント記録
  const recordProposalReady = useCallback(
    async (params: {
      clientId: string;
      proposalDocumentUrl?: string;
      proposalNotes?: string;
      actorId: ActorId;
    }) => {
      await usecase.recordProposalReady(params);
    },
    [usecase]
  );
  
  // クライアント作成
  const createClient = useCallback(
    async (params: {
      name: string;
      initialStage: string;
      salesRepId?: string;
      directionRepId?: string;
      actorId: ActorId;
      notes?: string;
    }) => {
      return await usecase.createClient(params);
    },
    [usecase]
  );

  // P3-A: クライアント名変更
  const updateClientName = useCallback(
    async (params: {
      clientId: string;
      name: string;
      actorId?: ActorId; // optional: 取得失敗でも保存継続（Mode A挙動不変）
      notes?: string; // optional: 変更経路追跡用（actorId未定義時の補完）
    }) => {
      await usecase.updateClientName(params);
    },
    [usecase]
  );

  // P3-B: 月額料金変更
  const updateMonthlyFee = useCallback(
    async (params: {
      clientId: string;
      contractId: string;
      monthlyFee: number;
      actorId?: ActorId; // optional: 取得失敗でも保存継続（Mode A挙動不変）
      notes?: string; // optional: 変更経路追跡用（actorId未定義時の補完）
    }) => {
      await usecase.updateMonthlyFee(params);
    },
    [usecase]
  );

  return {
    transitionStage,
    setSalesOwner,
    setDirectionOwner,
    setSupportOwner,
    recordAiUrlIssued,
    recordProposalReady,
    createClient,
    updateClientName,
    updateMonthlyFee,
  };
}

/**
 * 便利ヘルパー: システムActorでStage遷移
 */
export function useClientStageTransition() {
  const { transitionStage } = useClientUsecases();

  const transitionAsSystem = useCallback(
    async (clientId: string, nextStage: string, notes?: string) => {
      await transitionStage({
        clientId,
        nextStage,
        actorId: 'system',
        notes,
      });
    },
    [transitionStage]
  );

  return { transitionAsSystem };
}