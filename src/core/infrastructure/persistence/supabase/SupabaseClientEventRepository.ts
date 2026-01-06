// Supabase Client Event Repository Implementation
// Clean Architecture: Infrastructure Layer - Frameworks & Drivers

import type { IClientEventRepository } from '../../../modules/clients/application/ports/IClientEventRepository';
import type { ClientEvent } from '../../../modules/clients/domain/entities/clientEvent';
import { getSupabaseClient } from '../../../../utils/supabase';

const toActorId = (raw: string | null | undefined): ClientEvent['actorId'] => {
  if (!raw) return 'system';
  return `user:${raw}` as ClientEvent['actorId'];
};

const fromActorId = (actorId: ClientEvent['actorId']): string | null => {
  if (actorId === 'system') return null;
  if (actorId.startsWith('user:')) return actorId.slice('user:'.length);
  if (actorId.startsWith('client:')) return actorId.slice('client:'.length);
  return actorId;
};

const mapRowToEvent = (row: Record<string, any>): ClientEvent => {
  return {
    eventId: row.id,
    clientId: row.client_id,
    type: (row.type || row.event_type) as ClientEvent['type'],
    payload: row.payload || {},
    actorId: toActorId(row.actor_id),
    createdAt: row.created_at,
  };
};

export class SupabaseClientEventRepository implements IClientEventRepository {
  private supabase = getSupabaseClient();

  async listByClient(clientId: string): Promise<ClientEvent[]> {
    if (!this.supabase) throw new Error('Supabase not configured');
    const { data, error } = await this.supabase
      .from('client_events')
      .select('*')
      .eq('client_id', clientId)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return (data || []).map(mapRowToEvent);
  }

  async getAll(): Promise<ClientEvent[]> {
    if (!this.supabase) throw new Error('Supabase not configured');
    const { data, error } = await this.supabase
      .from('client_events')
      .select('*')
      .order('created_at', { ascending: true });
    if (error) throw error;
    return (data || []).map(mapRowToEvent);
  }

  async append(event: ClientEvent): Promise<void> {
    if (!this.supabase) throw new Error('Supabase not configured');
    const { error } = await this.supabase.from('client_events').insert({
      id: event.eventId,
      client_id: event.clientId,
      type: event.type,
      event_type: event.type,
      payload: event.payload,
      actor_id: fromActorId(event.actorId),
      created_at: event.createdAt,
    });
    if (error) throw error;
  }

  async bulkAppend(events: ClientEvent[]): Promise<void> {
    if (!this.supabase) throw new Error('Supabase not configured');
    if (events.length === 0) return;
    const payload = events.map((event) => ({
      id: event.eventId,
      client_id: event.clientId,
      type: event.type,
      event_type: event.type,
      payload: event.payload,
      actor_id: fromActorId(event.actorId),
      created_at: event.createdAt,
    }));
    const { error } = await this.supabase.from('client_events').insert(payload);
    if (error) throw error;
  }
}
