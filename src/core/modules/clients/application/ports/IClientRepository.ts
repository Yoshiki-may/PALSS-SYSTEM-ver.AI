// Client Repository Interface (Port)
// Clean Architecture: Application Layer - Ports
// 依存: Domain層のみ（Entity型定義）

/**
 * Client Entity型定義
 * 注: 完全な型定義は /types/index.ts にあるが、Portは最小限の定義で良い
 * ここでは必要最小限のフィールドのみ定義
 */
export interface Client {
  id: string;
  name: string;
  contractStatus: string;
  salesRepId?: string;
  directionRepId?: string;
  createdAt: string;
  updatedAt: string;
  [key: string]: unknown; // 拡張性のため
}

/**
 * Client Repository Interface (Port)
 * 
 * Clean Architectureの依存性逆転原則：
 * - Application層（このinterface）が定義
 * - Infrastructure層が実装
 * - Usecase層はこのinterfaceのみに依存
 */
export interface IClientRepository {
  /**
   * 全クライアント取得
   */
  getAllClients(): Promise<Client[]>;
  
  /**
   * ID指定でクライアント取得
   */
  getClientById(id: string): Promise<Client | null>;
  
  /**
   * 担当者IDでフィルタリング
   */
  getClientsByRepId(repId: string): Promise<Client[]>;
  
  /**
   * クライアント作成
   */
  createClient(client: Omit<Client, 'id' | 'createdAt' | 'updatedAt'>): Promise<Client>;
  
  /**
   * クライアント更新
   */
  updateClient(id: string, updates: Partial<Client>): Promise<Client>;

  /**
   * Stage遷移（RPC対応がある場合のみ実装）
   * - Supabase: stage更新 + client_events追記を同一トランザクションで実行
   * - Legacy/Mock: 未実装ならUsecase側でフォールバック
   */
  transitionClientStage?: (params: {
    clientId: string;
    nextStage: string;
    actorId: string;
    notes?: string;
  }) => Promise<Client>;

  /**
   * Direction任命（RPC対応がある場合のみ実装）
   */
  assignDirectionRep?: (params: {
    clientId: string;
    directionRepId: string | null;
    actorId: string;
  }) => Promise<Client>;
  
  /**
   * クライアント削除
   */
  deleteClient(id: string): Promise<void>;
  
  /**
   * P3-B: 契約月額料金更新
   * 注: Contract更新はClient Repositoryの責務外だが、暫定的にここに配置
   * 将来的にはIContractRepositoryへ移行すべき
   */
  updateContractMonthlyFee(clientId: string, contractId: string, monthlyFee: number): Promise<void>;
}
