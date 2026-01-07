// Supabase Client Repository Implementation
// Clean Architecture: Infrastructure Layer - Frameworks & Drivers

import type { IClientRepository, Client } from '../../../modules/clients/application/ports/IClientRepository';
import { getSupabaseClient } from '../../../../utils/supabase';

const toSnakeClient = (client: Partial<Client>): Record<string, any> => {
  const updates: Record<string, any> = { ...client };
  if ('contractStatus' in updates) {
    updates.contract_status = updates.contractStatus;
    delete updates.contractStatus;
  }
  if ('salesRepId' in updates) {
    updates.sales_rep_id = updates.salesRepId;
    delete updates.salesRepId;
  }
  if ('directionRepId' in updates) {
    updates.direction_rep_id = updates.directionRepId;
    delete updates.directionRepId;
  }
  if ('createdAt' in updates) {
    updates.created_at = updates.createdAt;
    delete updates.createdAt;
  }
  if ('updatedAt' in updates) {
    updates.updated_at = updates.updatedAt;
    delete updates.updatedAt;
  }
  return updates;
};

const toClient = (row: Record<string, any>): Client => {
  return {
    id: row.id,
    name: row.name,
    contractStatus: row.contract_status ?? row.stage ?? '',
    salesRepId: row.sales_rep_id ?? undefined,
    directionRepId: row.direction_rep_id ?? undefined,
    createdAt: row.created_at ?? new Date().toISOString(),
    updatedAt: row.updated_at ?? row.created_at ?? new Date().toISOString(),
  };
};

export class SupabaseClientRepository implements IClientRepository {
  private supabase = getSupabaseClient();

  async getAllClients(): Promise<Client[]> {
    if (!this.supabase) throw new Error('Supabase not configured');
    const { data, error } = await this.supabase.from('clients').select('*');
    if (error) throw error;
    return (data || []).map(toClient);
  }

  async getClientById(id: string): Promise<Client | null> {
    if (!this.supabase) throw new Error('Supabase not configured');
    const { data, error } = await this.supabase.from('clients').select('*').eq('id', id).single();
    if (error) return null;
    return data ? toClient(data as Record<string, any>) : null;
  }

  async getClientsByRepId(repId: string): Promise<Client[]> {
    if (!this.supabase) throw new Error('Supabase not configured');
    const { data, error } = await this.supabase
      .from('clients')
      .select('*')
      .or(`sales_rep_id.eq.${repId},direction_rep_id.eq.${repId}`);
    if (error) throw error;
    return (data || []).map(toClient);
  }

  async createClient(client: Omit<Client, 'id' | 'createdAt' | 'updatedAt'>): Promise<Client> {
    if (!this.supabase) throw new Error('Supabase not configured');
    const payload = toSnakeClient(client);
    const { data, error } = await this.supabase.from('clients').insert(payload).select().single();
    if (error) throw error;
    return toClient(data as Record<string, any>);
  }

  async updateClient(id: string, updates: Partial<Client>): Promise<Client> {
    if (!this.supabase) throw new Error('Supabase not configured');
    const payload = toSnakeClient(updates);
    const { data, error } = await this.supabase
      .from('clients')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return toClient(data as Record<string, any>);
  }

  async transitionClientStage(params: {
    clientId: string;
    nextStage: string;
    actorId: string;
    notes?: string;
  }): Promise<Client> {
    if (!this.supabase) throw new Error('Supabase not configured');
    const { data, error } = await this.supabase.rpc('transition_client_stage', {
      client_id: params.clientId,
      next_stage: params.nextStage,
      actor_id: params.actorId,
      notes: params.notes ?? null,
    });
    if (error) throw error;
    const row = Array.isArray(data) ? data[0] : data;
    if (!row) throw new Error('transition_client_stage returned empty result');
    return toClient(row as Record<string, any>);
  }

  async assignDirectionRep(params: {
    clientId: string;
    directionRepId: string | null;
    actorId: string;
  }): Promise<Client> {
    if (!this.supabase) throw new Error('Supabase not configured');
    const { data, error } = await this.supabase.rpc('assign_direction_rep', {
      client_id: params.clientId,
      direction_uid: params.directionRepId,
      actor_id: params.actorId,
    });
    if (error) throw error;
    const row = Array.isArray(data) ? data[0] : data;
    if (!row) throw new Error('assign_direction_rep returned empty result');
    return toClient(row as Record<string, any>);
  }

  async deleteClient(id: string): Promise<void> {
    if (!this.supabase) throw new Error('Supabase not configured');
    const { error } = await this.supabase.from('clients').delete().eq('id', id);
    if (error) throw error;
  }

  async updateContractMonthlyFee(clientId: string, contractId: string, monthlyFee: number): Promise<void> {
    if (!this.supabase) throw new Error('Supabase not configured');
    const { error } = await this.supabase
      .from('contracts')
      .update({ monthly_fee: monthlyFee })
      .eq('id', contractId)
      .eq('client_id', clientId);
    if (error) throw error;
  }
}
