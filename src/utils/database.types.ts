// Database Types
// Supabase Database型定義（ダミー）
// 実際のSupabaseスキーマに合わせて更新してください

export type Database = {
  public: {
    Tables: {
      members: {
        Row: {
          id: string;
          auth_uid?: string | null;
          auth_id?: string | null;
          email: string;
          name?: string | null;
          display_name?: string | null;
          must_change_password?: boolean | null;
          profile_completed_at?: string | null;
          role: string;
          org_id: string;
          client_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Insert: {
          id?: string;
          auth_uid?: string | null;
          auth_id?: string | null;
          email: string;
          name?: string | null;
          display_name?: string | null;
          must_change_password?: boolean | null;
          profile_completed_at?: string | null;
          role: string;
          org_id: string;
          client_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          auth_uid?: string | null;
          auth_id?: string | null;
          email?: string;
          name?: string | null;
          display_name?: string | null;
          must_change_password?: boolean | null;
          profile_completed_at?: string | null;
          role?: string;
          org_id?: string;
          client_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      clients: {
        Row: {
          id: string;
          org_id: string;
          name: string;
          industry: string | null;
          company_url?: string | null;
          logo_url?: string | null;
          contract_status: string;
          sales_rep_id?: string | null;
          direction_rep_id?: string | null;
          linked_client_user_id?: string | null;
          priority?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Insert: {
          id?: string;
          org_id: string;
          name: string;
          industry?: string | null;
          company_url?: string | null;
          logo_url?: string | null;
          contract_status?: string;
          sales_rep_id?: string | null;
          direction_rep_id?: string | null;
          linked_client_user_id?: string | null;
          priority?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          org_id?: string;
          name?: string;
          industry?: string | null;
          company_url?: string | null;
          logo_url?: string | null;
          contract_status?: string;
          sales_rep_id?: string | null;
          direction_rep_id?: string | null;
          linked_client_user_id?: string | null;
          priority?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      tasks: {
        Row: {
          id: string;
          org_id: string;
          client_id: string;
          title: string;
          description?: string | null;
          status: string;
          platform?: string | null;
          due_date?: string | null;
          post_date?: string | null;
          assignee_id?: string | null;
          created_at?: string;
          updated_at?: string;
          last_activity_at?: string | null;
          completed_at?: string | null;
        };
        Insert: {
          id?: string;
          org_id: string;
          client_id: string;
          title: string;
          description?: string | null;
          status?: string;
          platform?: string | null;
          due_date?: string | null;
          post_date?: string | null;
          assignee_id?: string | null;
          created_at?: string;
          updated_at?: string;
          last_activity_at?: string | null;
          completed_at?: string | null;
        };
        Update: {
          id?: string;
          org_id?: string;
          client_id?: string;
          title?: string;
          description?: string | null;
          status?: string;
          platform?: string | null;
          due_date?: string | null;
          post_date?: string | null;
          assignee_id?: string | null;
          created_at?: string;
          updated_at?: string;
          last_activity_at?: string | null;
          completed_at?: string | null;
        };
      };
      approvals: {
        Row: {
          id: string;
          org_id: string;
          client_id: string;
          title: string;
          description?: string | null;
          status: string;
          type?: string | null;
          due_date?: string | null;
          submitter_id?: string | null;
          created_at?: string;
          updated_at?: string;
          completed_at?: string | null;
        };
        Insert: {
          id?: string;
          org_id: string;
          client_id: string;
          title: string;
          description?: string | null;
          status?: string;
          type?: string | null;
          due_date?: string | null;
          submitter_id?: string | null;
          created_at?: string;
          updated_at?: string;
          completed_at?: string | null;
        };
        Update: {
          id?: string;
          org_id?: string;
          client_id?: string;
          title?: string;
          description?: string | null;
          status?: string;
          type?: string | null;
          due_date?: string | null;
          submitter_id?: string | null;
          created_at?: string;
          updated_at?: string;
          completed_at?: string | null;
        };
      };
      comments: {
        Row: {
          id: string;
          org_id: string;
          client_id: string;
          task_id?: string | null;
          approval_id?: string | null;
          user_id?: string | null;
          content: string;
          is_from_client?: boolean | null;
          created_at?: string;
        };
        Insert: {
          id?: string;
          org_id: string;
          client_id: string;
          task_id?: string | null;
          approval_id?: string | null;
          user_id?: string | null;
          content: string;
          is_from_client?: boolean | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          org_id?: string;
          client_id?: string;
          task_id?: string | null;
          approval_id?: string | null;
          user_id?: string | null;
          content?: string;
          is_from_client?: boolean | null;
          created_at?: string;
        };
      };
      contracts: {
        Row: {
          id: string;
          org_id: string;
          client_id: string;
          status: string;
          monthly_fee?: number | null;
          start_date?: string | null;
          end_date?: string | null;
          renewal_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Insert: {
          id?: string;
          org_id: string;
          client_id: string;
          status?: string;
          monthly_fee?: number | null;
          start_date?: string | null;
          end_date?: string | null;
          renewal_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          org_id?: string;
          client_id?: string;
          status?: string;
          monthly_fee?: number | null;
          start_date?: string | null;
          end_date?: string | null;
          renewal_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      notifications: {
        Row: {
          id: string;
          org_id: string;
          target_user_id: string;
          type: string;
          title: string;
          message?: string | null;
          read?: boolean | null;
          related_client_id?: string | null;
          related_item_id?: string | null;
          created_at?: string;
        };
        Insert: {
          id?: string;
          org_id: string;
          target_user_id: string;
          type: string;
          title: string;
          message?: string | null;
          read?: boolean | null;
          related_client_id?: string | null;
          related_item_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          org_id?: string;
          target_user_id?: string;
          type?: string;
          title?: string;
          message?: string | null;
          read?: boolean | null;
          related_client_id?: string | null;
          related_item_id?: string | null;
          created_at?: string;
        };
      };
      client_events: {
        Row: {
          id: string;
          org_id: string;
          client_id: string;
          event_type: string;
          actor_id?: string | null;
          notes?: string | null;
          payload?: unknown | null;
          created_at?: string;
        };
        Insert: {
          id?: string;
          org_id: string;
          client_id: string;
          event_type: string;
          actor_id?: string | null;
          notes?: string | null;
          payload?: unknown | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          org_id?: string;
          client_id?: string;
          event_type?: string;
          actor_id?: string | null;
          notes?: string | null;
          payload?: unknown | null;
          created_at?: string;
        };
      };
      ai_input_ledger: {
        Row: {
          id: string;
          org_id: string;
          client_id: string;
          questionnaire_id: string;
          schema_version: string;
          answers_raw: unknown;
          answers_normalized: unknown;
          submitted_at?: string;
          submitted_by: string;
          source: string;
          created_at?: string;
        };
        Insert: {
          id?: string;
          org_id: string;
          client_id: string;
          questionnaire_id: string;
          schema_version: string;
          answers_raw: unknown;
          answers_normalized: unknown;
          submitted_at?: string;
          submitted_by: string;
          source: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          org_id?: string;
          client_id?: string;
          questionnaire_id?: string;
          schema_version?: string;
          answers_raw?: unknown;
          answers_normalized?: unknown;
          submitted_at?: string;
          submitted_by?: string;
          source?: string;
          created_at?: string;
        };
      };
      ai_outputs: {
        Row: {
          id: string;
          org_id: string;
          client_id: string;
          client_name: string;
          input_record_id?: string | null;
          type: string;
          subtype?: string | null;
          prompt_version?: string | null;
          model?: string | null;
          generated_at?: string;
          sections: unknown;
          evaluation_decision?: string | null;
          evaluation_reason_tags?: string[] | null;
          reviewer_id?: string | null;
          evaluation_notes?: string | null;
          evaluated_at?: string | null;
        };
        Insert: {
          id?: string;
          org_id: string;
          client_id: string;
          client_name: string;
          input_record_id?: string | null;
          type: string;
          subtype?: string | null;
          prompt_version?: string | null;
          model?: string | null;
          generated_at?: string;
          sections: unknown;
          evaluation_decision?: string | null;
          evaluation_reason_tags?: string[] | null;
          reviewer_id?: string | null;
          evaluation_notes?: string | null;
          evaluated_at?: string | null;
        };
        Update: {
          id?: string;
          org_id?: string;
          client_id?: string;
          client_name?: string;
          input_record_id?: string | null;
          type?: string;
          subtype?: string | null;
          prompt_version?: string | null;
          model?: string | null;
          generated_at?: string;
          sections?: unknown;
          evaluation_decision?: string | null;
          evaluation_reason_tags?: string[] | null;
          reviewer_id?: string | null;
          evaluation_notes?: string | null;
          evaluated_at?: string | null;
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
