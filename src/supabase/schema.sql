-- PALSS SYSTEM - Database Schema
-- Phase 9: Supabase統合
-- 実行順序: このファイルをSupabase SQLエディタで実行してください

-- ==============================
-- 1. Organizations（組織）
-- ==============================
CREATE TABLE IF NOT EXISTS organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==============================
-- 2. Members（メンバー/SSOT正本）
-- ==============================
CREATE TABLE IF NOT EXISTS members (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  auth_uid UUID, -- 互換/移行用（idと同値推奨）
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL CHECK (role IN ('sales', 'direction', 'editor', 'creator', 'support', 'client')),
  display_name TEXT NOT NULL,
  client_id UUID, -- Clientロールの場合のみ使用
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_members_org_id ON members(org_id);
CREATE INDEX idx_members_role ON members(role);
CREATE INDEX idx_members_client_id ON members(client_id);

-- ==============================
-- 3. Clients（クライアント）
-- ==============================
CREATE TABLE IF NOT EXISTS clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  industry TEXT,
  company_url TEXT,
  logo_url TEXT,
  contract_status TEXT NOT NULL DEFAULT 'lead' CHECK (contract_status IN (
    'lead',
    'first-appointment-scheduled',
    'ai-url-issued',
    'hearing-completed',
    'proposal-preparing',
    'proposal-meeting-scheduled',
    'proposed',
    'contracted',
    'active',
    'paused',
    'lost',
    'terminated'
  )),
  sales_rep_id UUID REFERENCES members(id) ON DELETE SET NULL,
  direction_rep_id UUID REFERENCES members(id) ON DELETE SET NULL,
  linked_client_user_id UUID REFERENCES members(id) ON DELETE SET NULL,
  priority TEXT DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'low')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_clients_org_id ON clients(org_id);
CREATE INDEX idx_clients_priority ON clients(priority);

-- ==============================
-- 4. Tasks（タスク）
-- ==============================
CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in-progress', 'approval', 'rejected', 'completed')),
  platform TEXT CHECK (platform IN ('Instagram', 'Facebook', 'Twitter', 'LinkedIn', 'YouTube', 'TikTok')),
  due_date TIMESTAMP WITH TIME ZONE,
  post_date TIMESTAMP WITH TIME ZONE,
  assignee_id UUID REFERENCES members(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_activity_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_tasks_org_id ON tasks(org_id);
CREATE INDEX idx_tasks_client_id ON tasks(client_id);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_assignee_id ON tasks(assignee_id);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);
CREATE INDEX idx_tasks_last_activity_at ON tasks(last_activity_at);

-- ==============================
-- 5. Approvals（承認）
-- ==============================
CREATE TABLE IF NOT EXISTS approvals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'revision')),
  type TEXT CHECK (type IN ('video', 'image', 'copy')),
  due_date TIMESTAMP WITH TIME ZONE,
  submitter_id UUID REFERENCES members(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_approvals_org_id ON approvals(org_id);
CREATE INDEX idx_approvals_client_id ON approvals(client_id);
CREATE INDEX idx_approvals_status ON approvals(status);
CREATE INDEX idx_approvals_submitter_id ON approvals(submitter_id);

-- ==============================
-- 6. Comments（コメント）
-- ==============================
CREATE TABLE IF NOT EXISTS comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
  approval_id UUID REFERENCES approvals(id) ON DELETE CASCADE,
  user_id UUID REFERENCES members(id) ON DELETE SET NULL,
  content TEXT NOT NULL,
  is_from_client BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_comments_org_id ON comments(org_id);
CREATE INDEX idx_comments_client_id ON comments(client_id);
CREATE INDEX idx_comments_task_id ON comments(task_id);
CREATE INDEX idx_comments_approval_id ON comments(approval_id);
CREATE INDEX idx_comments_user_id ON comments(user_id);
CREATE INDEX idx_comments_created_at ON comments(created_at);

-- ==============================
-- 7. Contracts（契約）
-- ==============================
CREATE TABLE IF NOT EXISTS contracts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'pending', 'expired', 'cancelled', 'negotiating')),
  monthly_fee INTEGER,
  start_date DATE,
  end_date DATE,
  renewal_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_contracts_org_id ON contracts(org_id);
CREATE INDEX idx_contracts_client_id ON contracts(client_id);
CREATE INDEX idx_contracts_status ON contracts(status);
CREATE INDEX idx_contracts_renewal_date ON contracts(renewal_date);

-- ==============================
-- 8. Notifications（通知）
-- ==============================
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  target_user_id UUID REFERENCES members(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT,
  read BOOLEAN DEFAULT FALSE,
  related_client_id UUID REFERENCES clients(id) ON DELETE SET NULL,
  related_item_id UUID,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_notifications_org_id ON notifications(org_id);
CREATE INDEX idx_notifications_target_user_id ON notifications(target_user_id);
CREATE INDEX idx_notifications_read ON notifications(read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at);

-- ==============================
-- 9. Updated_at トリガー
-- ==============================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_members_updated_at BEFORE UPDATE ON members
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_clients_updated_at BEFORE UPDATE ON clients
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_approvals_updated_at BEFORE UPDATE ON approvals
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_contracts_updated_at BEFORE UPDATE ON contracts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ==============================
-- 10. Helper Functions
-- ==============================

-- 現在のユーザーのorg_idを取得
CREATE OR REPLACE FUNCTION auth.user_org_id()
RETURNS UUID AS $$
  SELECT org_id FROM members WHERE id = auth.uid();
$$ LANGUAGE SQL SECURITY DEFINER;

-- 現在のユーザーのroleを取得
CREATE OR REPLACE FUNCTION auth.user_role()
RETURNS TEXT AS $$
  SELECT role FROM members WHERE id = auth.uid();
$$ LANGUAGE SQL SECURITY DEFINER;

-- 現在のユーザーのclient_idを取得
CREATE OR REPLACE FUNCTION auth.user_client_id()
RETURNS UUID AS $$
  SELECT client_id FROM members WHERE id = auth.uid();
$$ LANGUAGE SQL SECURITY DEFINER;

-- ==============================
-- 11. Client Events（append-only）
-- ==============================
CREATE TABLE IF NOT EXISTS client_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  actor_id UUID REFERENCES members(id) ON DELETE SET NULL,
  notes TEXT,
  payload JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_client_events_org_id ON client_events(org_id);
CREATE INDEX idx_client_events_client_id ON client_events(client_id);
CREATE INDEX idx_client_events_event_type ON client_events(event_type);

-- ==============================
-- 12. AI Input Ledger（append-only）
-- ==============================
CREATE TABLE IF NOT EXISTS ai_input_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  questionnaire_id TEXT NOT NULL,
  schema_version TEXT NOT NULL,
  answers_raw JSONB NOT NULL,
  answers_normalized JSONB NOT NULL,
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  submitted_by TEXT NOT NULL,
  source TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_ai_input_ledger_org_id ON ai_input_ledger(org_id);
CREATE INDEX idx_ai_input_ledger_client_id ON ai_input_ledger(client_id);
CREATE INDEX idx_ai_input_ledger_questionnaire_id ON ai_input_ledger(questionnaire_id);

-- ==============================
-- 13. AI Outputs（append-only）
-- ==============================
CREATE TABLE IF NOT EXISTS ai_outputs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  client_name TEXT NOT NULL,
  input_record_id UUID REFERENCES ai_input_ledger(id) ON DELETE SET NULL,
  type TEXT NOT NULL,
  subtype TEXT,
  prompt_version TEXT,
  model TEXT,
  generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  sections JSONB NOT NULL,
  evaluation_decision TEXT,
  evaluation_reason_tags TEXT[],
  reviewer_id UUID REFERENCES members(id) ON DELETE SET NULL,
  evaluation_notes TEXT,
  evaluated_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_ai_outputs_org_id ON ai_outputs(org_id);
CREATE INDEX idx_ai_outputs_client_id ON ai_outputs(client_id);
CREATE INDEX idx_ai_outputs_type ON ai_outputs(type);

-- ==============================
-- 完了
-- ==============================
-- スキーマ作成が完了しました。
-- 次に rls.sql を実行してRow Level Securityを設定してください。
