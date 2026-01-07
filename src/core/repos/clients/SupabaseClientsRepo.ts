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
    contractStatus: row.contract_status ?? row.stage ?? null,
    salesRepId: row.sales_rep_id ?? null,
    directionRepId: row.direction_rep_id ?? null,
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
    requestedBy: row.requested_by ?? null,
    fromDirectionRepId: row.from_direction_rep_id ?? null,
    toDirectionRepId,
    requestedDirectionRepId: toDirectionRepId,
    status: row.status,
    approvedBy,
    decidedBy: approvedBy,
    createdAt: row.created_at ?? null,
    decidedAt: row.decided_at ?? null,
  };
};

// Contract: src/docs/implementation/supabase/DIRECTION_CHANGE_REQUESTS_CONTRACT.md
const DIRECTION_CHANGE_REQUEST_SELECT = [
  'id',
  'client_id',
  'org_id',
  'requested_by',
  'from_direction_rep_id',
  'to_direction_rep_id',
  'status',
  'approved_by',
  'created_at',
  'decided_at',
].join(',');

export class SupabaseClientsRepo implements ClientsRepo {
  private supabase = getSupabaseClient();

  async fetchVisibleClients(): Promise<VisibleClient[]> {
    if (!this.supabase) throw new Error('Supabase not configured');
    const { data, error } = await this.supabase
      .from('clients')
      .select(
        [
          'id',
          'org_id',
          'name',
          'stage',
          'contract_status',
          'sales_rep_id',
          'direction_rep_id',
          'editor_rep_id',
          'creator_rep_id',
          'support_rep_id',
          'direction_change_count',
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

    const { error } = await this.supabase.rpc('assign_direction_rep', {
      client_id: params.clientId,
      direction_uid: params.directionRepId,
      actor_id: params.actorId,
    });

    if (error) {
      const fallback = await this.supabase
        .from('clients')
        .update({ direction_rep_id: params.directionRepId })
        .eq('id', params.clientId);
      if (fallback.error) {
        throw error;
      }
    }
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
    if (Object.keys(updates).length === 0) return;

    const { error } = await this.supabase
      .from('clients')
      .update(updates)
      .eq('id', params.clientId);
    if (error) throw error;
  }

  async createDirectionChangeRequest(params: {
    clientId: string;
    directionRepId: string | null;
    actorId: string;
  }): Promise<DirectionChangeRequest> {
    if (!this.supabase) throw new Error('Supabase not configured');
    const { data, error } = await this.supabase
      .from('direction_change_requests')
      .insert({
        client_id: params.clientId,
        status: 'pending',
        to_direction_rep_id: params.directionRepId,
      })
      .select(DIRECTION_CHANGE_REQUEST_SELECT)
      .single();
    if (error) throw error;
    return mapDirectionRequestRow(data as Record<string, any>);
  }

  async listPendingDirectionChangeRequests(): Promise<DirectionChangeRequest[]> {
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
      })
      .eq('id', params.requestId);
    if (error) throw error;
  }
}
