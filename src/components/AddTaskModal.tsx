import { X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { getAllClients, ClientData } from '../utils/clientData';
import { getCurrentUser } from '../utils/mockDatabase';
import { getDataMode } from '../utils/supabase';

export interface NewTaskData {
  title: string;
  description: string;
  clientId: string;
  priority: 'high' | 'medium' | 'low';
  deadline: string;
  assignee: string;
  status: 'todo' | 'in-progress' | 'review' | 'completed';
  platform: string;
}

interface AddTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (task: NewTaskData) => void;
  onTaskAdded?: () => void;
}

export function AddTaskModal({ isOpen, onClose, onSave, onTaskAdded }: AddTaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [clientId, setClientId] = useState('');
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [deadline, setDeadline] = useState('');
  const [assignee, setAssignee] = useState('');
  const [status, setStatus] = useState<'todo' | 'in-progress' | 'review' | 'completed'>('todo');
  const [platform, setPlatform] = useState('Instagram');
  const [error, setError] = useState('');
  const [clients, setClients] = useState<ClientData[]>([]);
  const dataMode = getDataMode();

  useEffect(() => {
    if (isOpen) {
      // モーダルが開いたときにクライアント一覧を取得
      const currentUser = getCurrentUser();
      const allClients = getAllClients();
      
      // 現在のユーザーの担当クライアントのみを表示
      const userClients = dataMode === 'supabase'
        ? allClients
        : (currentUser
          ? allClients.filter(c => (
              c.assignedTo === currentUser.id ||
              c.salesRepId === currentUser.id ||
              c.directionRepId === currentUser.id
            ))
          : allClients);
      
      setClients(userClients);
      
      // デフォルトの担当者を現在のユーザーに設定
      if (currentUser) {
        setAssignee(currentUser.name);
      }
      
      // デフォルトの期限を明日に設定
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setDeadline(tomorrow.toISOString().split('T')[0]);
    }
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim()) {
      setError('タスク名を入力してください');
      return;
    }
    
    if (!clientId) {
      setError('クライアントを選択してください');
      return;
    }
    
    if (!deadline) {
      setError('期限を設定してください');
      return;
    }

    onSave({
      title,
      description,
      clientId,
      priority,
      deadline,
      assignee,
      status,
      platform
    });
    onTaskAdded?.();

    // フォームをリセット
    setTitle('');
    setDescription('');
    setClientId('');
    setPriority('medium');
    setDeadline('');
    setStatus('todo');
    setPlatform('Instagram');
    setError('');
  };

  const handleClose = () => {
    setTitle('');
    setDescription('');
    setClientId('');
    setPriority('medium');
    setDeadline('');
    setStatus('todo');
    setPlatform('Instagram');
    setError('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-card border border-border rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-card border-b border-border px-6 py-4 flex items-center justify-between z-10">
          <h2 className="text-lg text-card-foreground">新規タスク作成</h2>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-accent rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-lg text-sm text-red-700 dark:text-red-400">
              {error}
            </div>
          )}

          {/* タスク名 */}
          <div>
            <label htmlFor="title" className="block text-sm text-card-foreground mb-2">
              タスク名 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例: Instagram投稿作成"
              className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          {/* 説明 */}
          <div>
            <label htmlFor="description" className="block text-sm text-card-foreground mb-2">
              説明
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="タスクの詳細を入力..."
              rows={3}
              className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
            />
          </div>

          {/* クライアント */}
          <div>
            <label htmlFor="client" className="block text-sm text-card-foreground mb-2">
              クライアント <span className="text-red-500">*</span>
            </label>
            <select
              id="client"
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              <option value="">クライアントを選択</option>
              {clients.map(client => (
                <option key={client.id} value={client.id}>
                  {client.name}
                </option>
              ))}
            </select>
          </div>

          {/* 2カラムレイアウト */}
          <div className="grid grid-cols-2 gap-4">
            {/* 優先度 */}
            <div>
              <label htmlFor="priority" className="block text-sm text-card-foreground mb-2">
                優先度
              </label>
              <select
                id="priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as 'high' | 'medium' | 'low')}
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              >
                <option value="low">低</option>
                <option value="medium">中</option>
                <option value="high">高</option>
              </select>
            </div>

            {/* ステータス */}
            <div>
              <label htmlFor="status" className="block text-sm text-card-foreground mb-2">
                ステータス
              </label>
              <select
                id="status"
                value={status}
                onChange={(e) => setStatus(e.target.value as 'todo' | 'in-progress' | 'review' | 'completed')}
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              >
                <option value="todo">To Do</option>
                <option value="in-progress">進行中</option>
                <option value="review">レビュー待ち</option>
                <option value="completed">完了</option>
              </select>
            </div>
          </div>

          {/* 2カラムレイアウト */}
          <div className="grid grid-cols-2 gap-4">
            {/* プラットフォーム */}
            <div>
              <label htmlFor="platform" className="block text-sm text-card-foreground mb-2">
                プラットフォーム
              </label>
              <select
                id="platform"
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              >
                <option value="Instagram">Instagram</option>
                <option value="Twitter">Twitter</option>
                <option value="Facebook">Facebook</option>
                <option value="TikTok">TikTok</option>
                <option value="YouTube">YouTube</option>
                <option value="LinkedIn">LinkedIn</option>
              </select>
            </div>

            {/* 期限 */}
            <div>
              <label htmlFor="deadline" className="block text-sm text-card-foreground mb-2">
                期限 <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                id="deadline"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
          </div>

          {/* 担当者 */}
          <div>
            <label htmlFor="assignee" className="block text-sm text-card-foreground mb-2">
              担当者
            </label>
            <input
              type="text"
              id="assignee"
              value={assignee}
              onChange={(e) => setAssignee(e.target.value)}
              placeholder="担当者名"
              className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 px-4 py-2.5 bg-accent hover:bg-accent/80 text-card-foreground rounded-lg transition-colors"
            >
              キャンセル
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg transition-colors"
            >
              タスクを作成
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
