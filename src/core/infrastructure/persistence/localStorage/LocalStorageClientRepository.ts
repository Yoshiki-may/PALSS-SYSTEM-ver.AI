// LocalStorage Client Repository Implementation
// Clean Architecture: Infrastructure Layer - Frameworks & Drivers
// 依存: Application層のPort（interface）を実装

import type { IClientRepository, Client } from '../../../modules/clients/application/ports/IClientRepository';
import { storage, STORAGE_KEYS } from './storage';

/**
 * LocalStorageベースのClientRepository
 * 
 * Clean Architecture原則:
 * - IClientRepository（Port）を実装
 * - LocalStorageという詳細（Framework）に依存
 * - Application層はこの具象クラスを知らない（DIで注入）
 */
export class LocalStorageClientRepository implements IClientRepository {
  /**
   * 全クライアント取得
   */
  async getAllClients(): Promise<Client[]> {
    return Promise.resolve(storage.get<Client[]>(STORAGE_KEYS.CLIENTS) || []);
  }

  /**
   * ID指定でクライアント取得
   */
  async getClientById(id: string): Promise<Client | null> {
    const clients = await this.getAllClients();
    return clients.find(c => c.id === id) || null;
  }

  /**
   * 担当者IDでフィルタリング
   */
  async getClientsByRepId(repId: string): Promise<Client[]> {
    const clients = await this.getAllClients();
    return clients.filter(c => c.salesRepId === repId || c.directionRepId === repId);
  }

  /**
   * クライアント作成
   */
  async createClient(client: Omit<Client, 'id' | 'createdAt' | 'updatedAt'>): Promise<Client> {
    const clients = await this.getAllClients();
    const newClient: Client = {
      ...client,
      id: `client-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    } as Client;
    
    const updated = [...clients, newClient];
    storage.set(STORAGE_KEYS.CLIENTS, updated);
    return newClient;
  }

  /**
   * クライアント更新
   */
  async updateClient(id: string, updates: Partial<Client>): Promise<Client> {
    const clients = await this.getAllClients();
    const index = clients.findIndex(c => c.id === id);
    
    if (index === -1) {
      throw new Error(`Client not found: ${id}`);
    }
    
    const updatedClient = {
      ...clients[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    
    clients[index] = updatedClient;
    storage.set(STORAGE_KEYS.CLIENTS, clients);
    return updatedClient;
  }

  /**
   * クライアント削除
   */
  async deleteClient(id: string): Promise<void> {
    const clients = await this.getAllClients();
    const filtered = clients.filter(c => c.id !== id);
    storage.set(STORAGE_KEYS.CLIENTS, filtered);
  }

  /**
   * P3-B: 契約月額料金更新
   * 注: Contract更新はClient Repositoryの責務外だが、暫定的にここに配置
   * 将来的にはIContractRepositoryへ移行すべき
   */
  async updateContractMonthlyFee(clientId: string, contractId: string, monthlyFee: number): Promise<void> {
    const contracts = storage.get<any[]>(STORAGE_KEYS.CONTRACTS) || [];
    const contractIndex = contracts.findIndex(c => c.id === contractId && c.clientId === clientId);
    
    if (contractIndex === -1) {
      throw new Error(`Contract not found: ${contractId} for client ${clientId}`);
    }
    
    contracts[contractIndex] = {
      ...contracts[contractIndex],
      monthlyFee,
      updatedAt: new Date().toISOString(),
    };
    
    storage.set(STORAGE_KEYS.CONTRACTS, contracts);
  }

  /**
   * 一括作成
   */
  async bulkCreateClients(clients: Omit<Client, 'id' | 'createdAt' | 'updatedAt'>[]): Promise<Client[]> {
    const created: Client[] = [];
    for (const client of clients) {
      created.push(await this.createClient(client));
    }
    return created;
  }
}