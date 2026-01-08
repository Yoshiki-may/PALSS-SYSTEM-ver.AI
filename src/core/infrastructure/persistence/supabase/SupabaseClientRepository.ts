// Supabase Client Repository Implementation
// Clean Architecture: Infrastructure Layer - Frameworks & Drivers

import type { IClientRepository, Client } from '../../../modules/clients/application/ports/IClientRepository';
import { getSupabaseClient } from '../../../../utils/supabase';

const toSnakeClient = (client: Partial<Client>): Record<string, any> => {
  const updates: Record<string, any> = { ...client };

  if ('contractStatus' in updates) {
    // SSOT: persisted status is clients.stage (client_stage enum)
    updates.stage = updates.contractStatus;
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
    // SSOT: stage only
    contractStatus: row.stage ?? '',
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

  async createClient(client: Client): Promise<Client> {
    if (!this.supabase) throw new Error('Supabase not configured');
    const payload = toSnakeClient(client);
    const { data, error } = await this.supabase.from('clients').insert(payload).select('*').single();
    if (error) throw error;
    return toClient(data as Record<string, any>);
  }

  async updateClient(id: string, client: Partial<Client>): Promise<Client> {
    if (!this.supabase) throw new Error('Supabase not configured');
    const payload = toSnakeClient(client);

    const { data, error } = await this.supabase.from('clients').update(payload).eq('id', id).select('*').single();
    if (error) throw error;
    return toClient(data as Record<string, any>);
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
