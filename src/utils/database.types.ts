// Database Types
// Supabase Database型定義（ダミー）
// 実際のSupabaseスキーマに合わせて更新してください

export type Database = {
  public: {
    Tables: {
      clients: {
        Row: {
          id: string;
          name: string;
          industry: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          industry?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          industry?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      tasks: {
        Row: {
          id: string;
          client_id: string;
          title: string;
          status: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          client_id: string;
          title: string;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          client_id?: string;
          title?: string;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      // 必要に応じて他のテーブル型を追加
    };
    Views: {
      // ビューの型定義があれば追加
    };
    Functions: {
      // 関数の型定義があれば追加
    };
    Enums: {
      // 列挙型の定義があれば追加
    };
  };
};

