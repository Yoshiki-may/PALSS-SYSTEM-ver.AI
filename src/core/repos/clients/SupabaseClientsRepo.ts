// Supabase Clients Repo
// Clean Architecture: Infrastructure Layer (Supabase)

import { getSupabaseClient } from '../../../utils/supabase';
import type { ClientsRepo, DirectionChangeRequest, VisibleClient } from './ClientsRepo';

const mapClientRow = (row: Record<string, any>): VisibleClient => {
  return {
    id: row.id,
    orgId: row.org_id ?? null,
    name: row.name ?? '',
    stage: row.stage ?? null,
    // SSOT: clients.stage が唯一の永続ステータス
    contractStatus: row.stage ?? null,
    salesRepId: row.sales_rep_id ?? null,
    directionRepId: row.direction_rep_id ?? null,

    // NOTE: 以下は将来拡張/別DBで存在する可能性があるため、読み取りは残す（未selectでもundefined→nullになる）
    editorRepId: row.editor_rep_id ?? null,
    creatorRepId: row.creator_rep_id ?? null,
    supportRepId: row.support_rep_id ?? null,
    directionChangeCount: row.direction_change_count ?? null,

    createdAt: row.created_at ?? null,
    updatedAt: row.updated_at ?? null,
  };
};

const mapDirectionRequestRow = (row: Record<string, any>): DirectionChangeRequest => {
  const toDirectionRepId = row.to_direction_rep_id ?? null;
  const approvedBy = row.approved_by ?? null;
  return {
    id: row.id,
    clientId: row.client_id,
    orgId: row.org_id ?? null,
    fromDirectionRepId: row.from_direction_rep_id ?? null,
    toDirectionRepId,
    reason: row.reason ?? null,
    status: row.status ?? 'pending',
    approvedBy,
    createdAt: row.created_at ?? null,
    updatedAt: row.updated_at ?? null,
  };
};

const DIRECTION_CHANGE_REQUEST_SELECT = [
  'id',
  'client_id',
  'org_id',
  'from_direction_rep_id',
  'to_direction_rep_id',
  'reason',
  'status',
  'approved_by',
  'created_at',
  'updated_at',
].join(',');

export class SupabaseClientsRepo implements ClientsRepo {
  private supabase = getSupabaseClient();

  async fetchVisibleClients(): Promise<VisibleClient[]> {
    if (!this.supabase) throw new Error('Supabase not configured');

    // SSOTに存在が確認できている列だけをselectする（これで400を止める）
    const { data, error } = await this.supabase
      .from('clients')
      .select(
        [
          'id',
          'org_id',
          'name',
          'stage',
          'sales_rep_id',
          'direction_rep_id',
          'linked_client_user_id',
          'industry',
          'ai_url',
          'created_at',
          'updated_at',
        ].join(',')
      );

    if (error) throw error;
    return (data || []).map(mapClientRow);
  }

  async assignDirectionDirect(params: {
    clientId: string;
    directionRepId: string | null;
    actorId: string;
  }): Promise<void> {
    if (!this.supabase) throw new Error('Supabase not configured');
    const { error } = await this.supabase
      .from('clients')
      .update({
        direction_rep_id: params.directionRepId,
        updated_at: new Date().toISOString(),
      })
      .eq('id', params.clientId);
    if (error) throw error;
  }

  async assignSalesOwner(params: { clientId: string; salesRepId: string | null; actorId: string }): Promise<void> {
    if (!this.supabase) throw new Error('Supabase not configured');
    const { error } = await this.supabase
      .from('clients')
      .update({
        sales_rep_id: params.salesRepId,
        updated_at: new Date().toISOString(),
      })
      .eq('id', params.clientId);
    if (error) throw error;
  }

  async assignSupportOwner(params: { clientId: string; supportRepId: string | null; actorId: string }): Promise<void> {
    if (!this.supabase) throw new Error('Supabase not configured');
    const { error } = await this.supabase
      .from('clients')
      .update({
        support_rep_id: params.supportRepId,
        updated_at: new Date().toISOString(),
      })
      .eq('id', params.clientId);
    if (error) throw error;
  }

  async assignEditorCreator(params: {
    clientId: string;
    editorRepId?: string | null;
    creatorRepId?: string | null;
    actorId: string;
  }): Promise<void> {
    if (!this.supabase) throw new Error('Supabase not configured');
    const updates: Record<string, any> = {};
    if (params.editorRepId !== undefined) {
      updates.editor_rep_id = params.editorRepId;
    }
    if (params.creatorRepId !== undefined) {
      updates.creator_rep_id = params.creatorRepId;
    }
    updates.updated_at = new Date().toISOString();

    const { error } = await this.supabase.from('clients').update(updates).eq('id', params.clientId);
    if (error) throw error;
  }

  async requestDirectionChange(params: {
    clientId: string;
    fromDirectionRepId: string | null;
    toDirectionRepId: string | null;
    reason?: string | null;
    actorId: string;
  }): Promise<void> {
    if (!this.supabase) throw new Error('Supabase not configured');

    const payload = {
      client_id: params.clientId,
      from_direction_rep_id: params.fromDirectionRepId,
      to_direction_rep_id: params.toDirectionRepId,
      reason: params.reason ?? null,
      status: 'pending',
      approved_by: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { error } = await this.supabase.from('direction_change_requests').insert(payload);
    if (error) throw error;
  }

  async fetchPendingDirectionChangeRequests(): Promise<DirectionChangeRequest[]> {
    if (!this.supabase) throw new Error('Supabase not configured');
    const { data, error } = await this.supabase
      .from('direction_change_requests')
      .select(DIRECTION_CHANGE_REQUEST_SELECT)
      .eq('status', 'pending')
      .order('created_at', { ascending: true });
    if (error) throw error;
    return (data || []).map((row) => mapDirectionRequestRow(row as Record<string, any>));
  }

  async approveDirectionChangeRequest(params: { requestId: string; actorId: string }): Promise<void> {
    if (!this.supabase) throw new Error('Supabase not configured');
    const { error } = await this.supabase
      .from('direction_change_requests')
      .update({
        status: 'approved',
        approved_by: params.actorId,
        updated_at: new Date().toISOString(),
      })
      .eq('id', params.requestId);
    if (error) throw error;
  }

  async rejectDirectionChangeRequest(params: { requestId: string; actorId: string }): Promise<void> {
    if (!this.supabase) throw new Error('Supabase not configured');
    const { error } = await this.supabase
      .from('direction_change_requests')
      .update({
        status: 'rejected',
        updated_at: new Date().toISOString(),
      })
      .eq('id', params.requestId);
    if (error) throw error;
  }
}
