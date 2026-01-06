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
  return {
    id: row.id,
    clientId: row.client_id,
    requestedDirectionRepId:
      row.requested_direction_rep_id ?? row.direction_rep_id ?? null,
    status: row.status,
    requestedBy: row.requested_by ?? row.requested_by_id ?? null,
    decidedBy: row.decided_by ?? row.decided_by_id ?? null,
    createdAt: row.created_at ?? null,
    decidedAt: row.decided_at ?? null,
  };
};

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

  async requestDirectionChange(params: {
    clientId: string;
    directionRepId: string | null;
    actorId: string;
  }): Promise<DirectionChangeRequest> {
    if (!this.supabase) throw new Error('Supabase not configured');
    const { data, error } = await this.supabase
      .from('direction_change_requests')
      .insert({
        client_id: params.clientId,
        requested_direction_rep_id: params.directionRepId,
        status: 'pending',
        requested_by: params.actorId,
      })
      .select('*')
      .single();
    if (error) throw error;
    return mapDirectionRequestRow(data as Record<string, any>);
  }

  async listPendingDirectionChangeRequests(): Promise<DirectionChangeRequest[]> {
    if (!this.supabase) throw new Error('Supabase not configured');
    const { data, error } = await this.supabase
      .from('direction_change_requests')
      .select('*')
      .eq('status', 'pending')
      .order('created_at', { ascending: true });
    if (error) throw error;
    return (data || []).map((row) => mapDirectionRequestRow(row as Record<string, any>));
  }

  async decideDirectionChangeRequest(params: {
    requestId: string;
    decision: 'approved' | 'rejected';
    actorId: string;
  }): Promise<void> {
    if (!this.supabase) throw new Error('Supabase not configured');
    const { error } = await this.supabase
      .from('direction_change_requests')
      .update({
        status: params.decision,
        decided_by: params.actorId,
        decided_at: new Date().toISOString(),
      })
      .eq('id', params.requestId);
    if (error) throw error;
  }
}
