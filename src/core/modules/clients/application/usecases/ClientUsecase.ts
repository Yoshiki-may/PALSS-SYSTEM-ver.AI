// Client Usecase
// Clean Architecture: Application Layer - Use Cases
// 依存: Ports（インターフェース）とDomain（エンティティ・ヘルパー関数）のみ
// SSOT/SEI仕様完全準拠版

import type { IClientRepository } from '../ports/IClientRepository';
import type { IClientEventRepository } from '../ports/IClientEventRepository';
import type { ActorId } from '../../../../shared/domain/types/actor';
import { createClientEvent, CLIENT_EVENT_TYPE } from '../../domain/entities/clientEvent';
import { CLIENT_STAGE } from '../../domain/constants/status';

/**
 * Client Usecase Interface
 * 
 * SSOT/SEI原則:
 * - Repository直叩き禁止
 * - 全てのClient操作はこのUsecaseを経由
 * - Stage更新とEvent記録を同一操作で実行（二重正の防止）
 * - Gate機能でビジネスルール強制
 */
export interface IClientUsecase {
  /**
   * Stage遷移
   * - Stage更新 + STAGE_CHANGED Event append を同一操作で実行
   * - prevStage === nextStage の場合は何もしない（冪等性）
   * - Gate: nextStage === 'active' の場合、directionOwnerUserId必須
   */
  transitionStage(params: {
    clientId: string;
    nextStage: string;
    actorId: ActorId;
    notes?: string;
  }): Promise<void>;

  /**
   * 営業担当者の変更
   * - salesRepId更新 + SALES_OWNER_CHANGED Event append
   */
  setSalesOwner(params: {
    clientId: string;
    salesRepId: string | null;
    actorId: ActorId;
  }): Promise<void>;

  /**
   * ディレクション担当者の変更
   * - directionRepId更新 + DIRECTION_OWNER_CHANGED Event append
   */
  setDirectionOwner(params: {
    clientId: string;
    directionRepId: string | null;
    actorId: ActorId;
  }): Promise<void>;

  /**
   * サポート担当者の変更（RM-020: CP2_SCHEMA_LINKAGE）
   * - supportRepId更新 + SUPPORT_OWNER_CHANGED Event append
   * - OWNERSHIP_MODEL準拠（Support flow対応）
   */
  setSupportOwner(params: {
    clientId: string;
    supportRepId: string | null;
    actorId: ActorId;
  }): Promise<void>;
  
  /**
   * AI URL発行イベント記録
   * - AI_URL_ISSUED Event append
   * - Stage変更は別途transitionStageで実行
   */
  recordAiUrlIssued(params: {
    clientId: string;
    aiUrl: string;
    aiUrlExpiresAt: string;
    actorId: ActorId;
    notes?: string;
  }): Promise<void>;
  
  /**
   * 提案資料準備完了イベント記録
   * - PROPOSAL_READY Event append
   * - Stageは変更しない（読み取り専用イベント）
   */
  recordProposalReady(params: {
    clientId: string;
    proposalDocumentUrl?: string;
    proposalNotes?: string;
    actorId: ActorId;
  }): Promise<void>;
  
  /**
   * クライアント作成
   * - Client作成 + CLIENT_CREATED Event append
   */
  createClient(params: {
    name: string;
    initialStage: string;
    salesRepId?: string;
    directionRepId?: string;
    actorId: ActorId;
    notes?: string;
  }): Promise<{ clientId: string }>;

  /**
   * P3-A: クライアント名変更
   * - Client name更新（イベント記録なし: 基本情報変更はSSOT範囲外）
   */
  updateClientName(params: {
    clientId: string;
    name: string;
    actorId?: ActorId; // optional: 取得失敗でも保存継続（Mode A挙動不変）
    notes?: string; // optional: 変更経路追跡用（actorId未定義時の補完）
  }): Promise<void>;

  /**
   * P3-B: 月額料金変更
   * - Contract monthlyFee更新（イベント記録なし: 契約詳細変更はSSOT範囲外）
   */
  updateMonthlyFee(params: {
    clientId: string;
    contractId: string;
    monthlyFee: number;
    actorId?: ActorId; // optional: 取得失敗でも保存継続（Mode A挙動不変）
    notes?: string; // optional: 変更経路追跡用（actorId未定義時の補完）
  }): Promise<void>;
}

/**
 * Client Usecase実装
 * 
 * Clean Architecture原則:
 * - 具象Repositoryに依存しない（Portのみ）
 * - window/localStorage/React等のフレームワーク詳細に依存しない
 * - 純粋なビジネスロジックのみ
 * 
 * SSOT/SEI原則:
 * - 定数はCLIENT_STAGE/CLIENT_EVENT_TYPEから参照
 * - kebab直書き禁止
 */
export class ClientUsecase implements IClientUsecase {
  constructor(
    private clientRepo: IClientRepository,
    private eventRepo: IClientEventRepository
  ) {}

  async transitionStage(params: {
    clientId: string;
    nextStage: string;
    actorId: ActorId;
    notes?: string;
  }): Promise<void> {
    const client = await this.clientRepo.getClientById(params.clientId);
    
    if (!client) {
      throw new Error(`Client not found: ${params.clientId}`);
    }

    // 冪等性チェック（既に同じStageなら何もしない）
    if (client.contractStatus === params.nextStage) {
      console.log(`[ClientUsecase] Client ${params.clientId} is already in stage ${params.nextStage}. Skipping.`);
      return;
    }
    
    // ✅ GATE: active遷移時はdirectionOwnerUserId必須
    if (params.nextStage === CLIENT_STAGE.ACTIVE) {
      if (!client.directionRepId) {
        throw new Error(
          `Cannot transition to '${CLIENT_STAGE.ACTIVE}' without direction owner. ` +
          `Client: ${params.clientId}`
        );
      }
    }

    const prevStage = client.contractStatus;

    // Supabase RPC対応がある場合は原子的に遷移（stage更新 + event append）
    if (this.clientRepo.transitionClientStage) {
      await this.clientRepo.transitionClientStage({
        clientId: params.clientId,
        nextStage: params.nextStage,
        actorId: params.actorId,
        notes: params.notes,
      });
      console.log(`[ClientUsecase] Stage transition (RPC): ${prevStage} → ${params.nextStage} (Actor: ${params.actorId})`);
      return;
    }

    // Stage更新 + Event append（同一操作）
    await this.clientRepo.updateClient(params.clientId, {
      contractStatus: params.nextStage,
    });

    const event = createClientEvent({
      clientId: params.clientId,
      type: CLIENT_EVENT_TYPE.STAGE_CHANGED,
      payload: {
        prevStage,
        nextStage: params.nextStage,
        notes: params.notes,
      },
      actorId: params.actorId,
    });

    await this.eventRepo.append(event);

    console.log(`[ClientUsecase] Stage transition: ${prevStage} → ${params.nextStage} (Actor: ${params.actorId})`);
  }

  async setSalesOwner(params: {
    clientId: string;
    salesRepId: string | null;
    actorId: ActorId;
  }): Promise<void> {
    const client = await this.clientRepo.getClientById(params.clientId);
    
    if (!client) {
      throw new Error(`Client not found: ${params.clientId}`);
    }

    const prevOwnerId = client.salesRepId || null;

    // 変更がない場合はスキップ
    if (prevOwnerId === params.salesRepId) {
      console.log(`[ClientUsecase] Sales owner unchanged for ${params.clientId}. Skipping.`);
      return;
    }

    // Owner更新 + Event append（同一操作）
    await this.clientRepo.updateClient(params.clientId, {
      salesRepId: params.salesRepId || undefined,
    });

    const event = createClientEvent({
      clientId: params.clientId,
      type: CLIENT_EVENT_TYPE.SALES_OWNER_CHANGED,
      payload: {
        prevOwnerId,
        nextOwnerId: params.salesRepId,
      },
      actorId: params.actorId,
    });

    await this.eventRepo.append(event);

    console.log(`[ClientUsecase] Sales owner changed: ${prevOwnerId} → ${params.salesRepId} (Actor: ${params.actorId})`);
  }

  async setDirectionOwner(params: {
    clientId: string;
    directionRepId: string | null;
    actorId: ActorId;
  }): Promise<void> {
    const client = await this.clientRepo.getClientById(params.clientId);
    
    if (!client) {
      throw new Error(`Client not found: ${params.clientId}`);
    }

    const prevOwnerId = client.directionRepId || null;

    // 変更がない場合はスキップ
    if (prevOwnerId === params.directionRepId) {
      console.log(`[ClientUsecase] Direction owner unchanged for ${params.clientId}. Skipping.`);
      return;
    }

    // Supabase RPC対応がある場合は原子的に任命（owner更新 + event append）
    if (this.clientRepo.assignDirectionRep) {
      await this.clientRepo.assignDirectionRep({
        clientId: params.clientId,
        directionRepId: params.directionRepId ?? null,
        actorId: params.actorId,
      });
      console.log(`[ClientUsecase] Direction owner changed (RPC): ${prevOwnerId} → ${params.directionRepId} (Actor: ${params.actorId})`);
      return;
    }

    // Owner更新 + Event append（同一操作）
    await this.clientRepo.updateClient(params.clientId, {
      directionRepId: params.directionRepId || undefined,
    });

    const event = createClientEvent({
      clientId: params.clientId,
      type: CLIENT_EVENT_TYPE.DIRECTION_OWNER_CHANGED,
      payload: {
        prevOwnerId,
        nextOwnerId: params.directionRepId,
      },
      actorId: params.actorId,
    });

    await this.eventRepo.append(event);

    console.log(`[ClientUsecase] Direction owner changed: ${prevOwnerId} → ${params.directionRepId} (Actor: ${params.actorId})`);
  }
  
  async setSupportOwner(params: {
    clientId: string;
    supportRepId: string | null;
    actorId: ActorId;
  }): Promise<void> {
    const client = await this.clientRepo.getClientById(params.clientId);
    
    if (!client) {
      throw new Error(`Client not found: ${params.clientId}`);
    }

    const prevOwnerId = client.supportRepId || null;

    // 変更がない場合はスキップ
    if (prevOwnerId === params.supportRepId) {
      console.log(`[ClientUsecase] Support owner unchanged for ${params.clientId}. Skipping.`);
      return;
    }

    // Owner更新 + Event append（同一操作）
    await this.clientRepo.updateClient(params.clientId, {
      supportRepId: params.supportRepId || undefined,
    });

    const event = createClientEvent({
      clientId: params.clientId,
      type: CLIENT_EVENT_TYPE.SUPPORT_OWNER_CHANGED,
      payload: {
        prevOwnerId,
        nextOwnerId: params.supportRepId,
      },
      actorId: params.actorId,
    });

    await this.eventRepo.append(event);

    console.log(`[ClientUsecase] Support owner changed: ${prevOwnerId} → ${params.supportRepId} (Actor: ${params.actorId})`);
  }
  
  async recordAiUrlIssued(params: {
    clientId: string;
    aiUrl: string;
    aiUrlExpiresAt: string;
    actorId: ActorId;
    notes?: string;
  }): Promise<void> {
    const client = await this.clientRepo.getClientById(params.clientId);
    
    if (!client) {
      throw new Error(`Client not found: ${params.clientId}`);
    }
    
    // AI_URL_ISSUED Event append（Stageは変更しない）
    const event = createClientEvent({
      clientId: params.clientId,
      type: CLIENT_EVENT_TYPE.AI_URL_ISSUED,
      payload: {
        aiUrl: params.aiUrl,
        aiUrlExpiresAt: params.aiUrlExpiresAt,
        notes: params.notes,
      },
      actorId: params.actorId,
    });
    
    await this.eventRepo.append(event);
    
    console.log(`[ClientUsecase] AI URL issued for client ${params.clientId} (Actor: ${params.actorId})`);
  }
  
  async recordProposalReady(params: {
    clientId: string;
    proposalDocumentUrl?: string;
    proposalNotes?: string;
    actorId: ActorId;
  }): Promise<void> {
    const client = await this.clientRepo.getClientById(params.clientId);
    
    if (!client) {
      throw new Error(`Client not found: ${params.clientId}`);
    }
    
    // PROPOSAL_READY Event append（Stageは変更しない）
    const event = createClientEvent({
      clientId: params.clientId,
      type: CLIENT_EVENT_TYPE.PROPOSAL_READY,
      payload: {
        proposalDocumentUrl: params.proposalDocumentUrl,
        proposalNotes: params.proposalNotes,
      },
      actorId: params.actorId,
    });
    
    await this.eventRepo.append(event);
    
    console.log(`[ClientUsecase] Proposal ready for client ${params.clientId} (Actor: ${params.actorId})`);
  }
  
  async createClient(params: {
    name: string;
    initialStage: string;
    salesRepId?: string;
    directionRepId?: string;
    actorId: ActorId;
    notes?: string;
  }): Promise<{ clientId: string }> {
    // Client作成
    const client = await this.clientRepo.createClient({
      name: params.name,
      contractStatus: params.initialStage,
      salesRepId: params.salesRepId,
      directionRepId: params.directionRepId,
    });
    
    // CLIENT_CREATED Event append
    const event = createClientEvent({
      clientId: client.id,
      type: CLIENT_EVENT_TYPE.CLIENT_CREATED,
      payload: {
        initialStage: params.initialStage,
        clientName: params.name,
        notes: params.notes,
      },
      actorId: params.actorId,
    });
    
    await this.eventRepo.append(event);
    
    console.log(`[ClientUsecase] Client created: ${client.id} (Actor: ${params.actorId})`);
    
    return { clientId: client.id };
  }

  async updateClientName(params: {
    clientId: string;
    name: string;
    actorId?: ActorId; // optional: 取得失敗でも保存継続（Mode A挙動不変）
    notes?: string; // optional: 変更経路追跡用（actorId未定義時の補完）
  }): Promise<void> {
    const client = await this.clientRepo.getClientById(params.clientId);
    
    if (!client) {
      throw new Error(`Client not found: ${params.clientId}`);
    }

    // 変更がない場合はスキップ
    if (client.name === params.name) {
      console.log(`[ClientUsecase] Client name unchanged for ${params.clientId}. Skipping.`);
      return;
    }

    // Client name更新（イベント記録なし: 基本情報変更はSSOT範囲外）
    await this.clientRepo.updateClient(params.clientId, {
      name: params.name,
    });

    console.log(
      `[ClientUsecase] Client name changed: ${client.name} → ${params.name} ` +
      `(Actor: ${params.actorId || 'undefined'}${params.notes ? `, Notes: ${params.notes}` : ''})`
    );
  }

  async updateMonthlyFee(params: {
    clientId: string;
    contractId: string;
    monthlyFee: number;
    actorId?: ActorId; // optional: 取得失敗でも保存継続（Mode A挙動不変）
    notes?: string; // optional: 変更経路追跡用（actorId未定義時の補完）
  }): Promise<void> {
    const client = await this.clientRepo.getClientById(params.clientId);
    
    if (!client) {
      throw new Error(`Client not found: ${params.clientId}`);
    }

    // Contract monthlyFee更新（イベント記録なし: 契約詳細変更はSSOT範囲外）
    await this.clientRepo.updateContractMonthlyFee(params.clientId, params.contractId, params.monthlyFee);

    console.log(
      `[ClientUsecase] Contract monthly fee changed: ${params.contractId} → ${params.monthlyFee} ` +
      `(Actor: ${params.actorId || 'undefined'}${params.notes ? `, Notes: ${params.notes}` : ''})`
    );
  }
}
