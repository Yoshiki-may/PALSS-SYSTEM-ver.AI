import { Plus, Check, X, Trash2, Clock, AlertCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { 
  getSalesActionTasks, 
  addSalesActionTask, 
  updateSalesActionTask, 
  deleteSalesActionTask,
  getPipelineTaskTemplates,
  type SalesActionTask 
} from '../utils/clientData';
import { getCurrentUser } from '../utils/mockDatabase';

interface SalesTaskManagerProps {
  clientId: string;
  clientName: string;
  pipelineStage: 'lead' | 'proposal' | 'negotiation' | 'contract' | 'active';
  canEdit: boolean;
}

export function SalesTaskManager({ clientId, clientName, pipelineStage, canEdit }: SalesTaskManagerProps) {
  const [tasks, setTasks] = useState<SalesActionTask[]>([]);
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDescription, setNewTaskDescription] = useState('');
  const [newTaskDueDate, setNewTaskDueDate] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [showTemplates, setShowTemplates] = useState(false);

  const currentUser = getCurrentUser();

  useEffect(() => {
    loadTasks();
  }, [clientId]);

  const loadTasks = () => {
    const loadedTasks = getSalesActionTasks(clientId);
    setTasks(loadedTasks);
  };

  const handleAddTask = () => {
    if (!newTaskTitle || !newTaskDueDate || !currentUser) return;

    const success = addSalesActionTask({
      clientId,
      title: newTaskTitle,
      description: newTaskDescription,
      dueDate: newTaskDueDate,
      status: 'pending',
      priority: newTaskPriority,
      assignedTo: currentUser.id,
      pipelineStage
    });

    if (success) {
      setNewTaskTitle('');
      setNewTaskDescription('');
      setNewTaskDueDate('');
      setNewTaskPriority('medium');
      setIsAddingTask(false);
      loadTasks();
    }
  };

  const handleToggleTaskStatus = (taskId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';
    const success = updateSalesActionTask(clientId, taskId, { status: newStatus });
    if (success) {
      loadTasks();
    }
  };

  const handleDeleteTask = (taskId: string) => {
    const success = deleteSalesActionTask(clientId, taskId);
    if (success) {
      loadTasks();
    }
  };

  const handleUseTemplate = (template: { title: string; description: string; priority: 'high' | 'medium' | 'low' }) => {
    setNewTaskTitle(template.title);
    setNewTaskDescription(template.description);
    setNewTaskPriority(template.priority);
    setShowTemplates(false);
  };

  const templates = getPipelineTaskTemplates(pipelineStage);
  const pendingTasks = tasks.filter(t => t.status === 'pending' || t.status === 'in-progress');
  const completedTasks = tasks.filter(t => t.status === 'completed');

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-500/10';
      case 'medium': return 'text-amber-600 bg-amber-500/10';
      case 'low': return 'text-blue-600 bg-blue-500/10';
      default: return 'text-muted-foreground bg-secondary';
    }
  };

  const isOverdue = (dueDate: string) => {
    return new Date(dueDate) < new Date();
  };

  return (
    <div className="bg-card/80 backdrop-blur-xl rounded-2xl border border-border/50 p-6 shadow-xl shadow-black/5 transition-all hover:shadow-2xl hover:shadow-black/10">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-card-foreground flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Clock className="w-4 h-4 text-primary" strokeWidth={2.5} />
          </div>
          <span>営業アクション</span>
        </h2>
        {canEdit && !isAddingTask && (
          <button
            onClick={() => setIsAddingTask(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm text-primary bg-primary/5 hover:bg-primary/10 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-primary/20"
          >
            <Plus className="w-4 h-4" strokeWidth={2.5} />
            <span className="font-medium">タスク追加</span>
          </button>
        )}
      </div>

      {/* タスク追加フォーム */}
      {isAddingTask && (
        <div className="mb-4 p-4 rounded-lg border border-primary/50 bg-primary/5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm text-foreground">新しいタスク</h3>
            <button
              onClick={() => setShowTemplates(!showTemplates)}
              className="text-xs text-primary hover:underline"
            >
              {showTemplates ? 'テンプレートを閉じる' : 'テンプレートを使う'}
            </button>
          </div>

          {showTemplates && templates.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground">このステージの推奨タスク:</p>
              {templates.map((template, index) => (
                <button
                  key={index}
                  onClick={() => handleUseTemplate(template)}
                  className="w-full text-left px-3 py-2 rounded-lg border border-border hover:border-primary/50 bg-background transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-foreground">{template.title}</span>
                    <span className={`text-xs px-2 py-0.5 rounded ${getPriorityColor(template.priority)}`}>
                      {template.priority === 'high' ? '高' : template.priority === 'medium' ? '中' : '低'}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{template.description}</p>
                </button>
              ))}
            </div>
          )}

          <input
            type="text"
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder="タスクタイトル"
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm"
          />
          <textarea
            value={newTaskDescription}
            onChange={(e) => setNewTaskDescription(e.target.value)}
            placeholder="詳細（任意）"
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm resize-none"
            rows={2}
          />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted-foreground block mb-1">期限</label>
              <input
                type="date"
                value={newTaskDueDate}
                onChange={(e) => setNewTaskDueDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">優先度</label>
              <select
                value={newTaskPriority}
                onChange={(e) => setNewTaskPriority(e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm"
              >
                <option value="high">高</option>
                <option value="medium">中</option>
                <option value="low">低</option>
              </select>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleAddTask}
              disabled={!newTaskTitle || !newTaskDueDate}
              className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              追加
            </button>
            <button
              onClick={() => {
                setIsAddingTask(false);
                setNewTaskTitle('');
                setNewTaskDescription('');
                setNewTaskDueDate('');
                setNewTaskPriority('medium');
                setShowTemplates(false);
              }}
              className="flex-1 px-4 py-2 bg-secondary text-foreground rounded-lg hover:bg-secondary/80 transition-colors text-sm"
            >
              キャンセル
            </button>
          </div>
        </div>
      )}

      {/* 未完了タスク */}
      {pendingTasks.length > 0 && (
        <div className="space-y-2 mb-4">
          <h3 className="text-xs text-muted-foreground">未完了</h3>
          {pendingTasks.map((task) => (
            <div
              key={task.id}
              className={`group p-3 rounded-lg border transition-all ${
                isOverdue(task.dueDate) 
                  ? 'border-red-500/50 bg-red-500/5' 
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <div className="flex items-start gap-3">
                {canEdit && (
                  <button
                    onClick={() => handleToggleTaskStatus(task.id, task.status)}
                    className="mt-0.5 w-5 h-5 rounded border-2 border-border hover:border-primary transition-colors flex items-center justify-center"
                  >
                    {task.status === 'completed' && <Check className="w-3 h-3 text-primary" strokeWidth={3} />}
                  </button>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h4 className="text-sm text-foreground">{task.title}</h4>
                    <div className="flex items-center gap-2">
                      {isOverdue(task.dueDate) && (
                        <AlertCircle className="w-4 h-4 text-red-600" strokeWidth={2} />
                      )}
                      <span className={`text-xs px-2 py-0.5 rounded ${getPriorityColor(task.priority)}`}>
                        {task.priority === 'high' ? '高' : task.priority === 'medium' ? '中' : '低'}
                      </span>
                    </div>
                  </div>
                  {task.description && (
                    <p className="text-xs text-muted-foreground mb-2">{task.description}</p>
                  )}
                  <div className="flex items-center justify-between">
                    <span className={`text-xs ${isOverdue(task.dueDate) ? 'text-red-600' : 'text-muted-foreground'}`}>
                      期限: {new Date(task.dueDate).toLocaleDateString('ja-JP')}
                    </span>
                    {canEdit && (
                      <button
                        onClick={() => handleDeleteTask(task.id)}
                        className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-destructive/10 transition-all"
                      >
                        <Trash2 className="w-3 h-3 text-destructive" strokeWidth={2} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 完了済みタスク */}
      {completedTasks.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-xs text-muted-foreground">完了済み</h3>
          {completedTasks.map((task) => (
            <div
              key={task.id}
              className="group p-3 rounded-lg border border-border bg-secondary/30 opacity-60"
            >
              <div className="flex items-start gap-3">
                {canEdit && (
                  <button
                    onClick={() => handleToggleTaskStatus(task.id, task.status)}
                    className="mt-0.5 w-5 h-5 rounded border-2 border-chart-2 bg-chart-2 transition-colors flex items-center justify-center"
                  >
                    <Check className="w-3 h-3 text-white" strokeWidth={3} />
                  </button>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h4 className="text-sm text-foreground line-through">{task.title}</h4>
                    {canEdit && (
                      <button
                        onClick={() => handleDeleteTask(task.id)}
                        className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-destructive/10 transition-all"
                      >
                        <Trash2 className="w-3 h-3 text-destructive" strokeWidth={2} />
                      </button>
                    )}
                  </div>
                  {task.completedAt && (
                    <span className="text-xs text-chart-2">
                      完了: {new Date(task.completedAt).toLocaleDateString('ja-JP')}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* タスクがない場合 */}
      {tasks.length === 0 && !isAddingTask && (
        <div className="text-center py-8 text-muted-foreground">
          <Clock className="w-12 h-12 mx-auto mb-2 opacity-30" strokeWidth={1.5} />
          <p className="text-sm">タスクがありません</p>
          {canEdit && (
            <p className="text-xs mt-1">「タスク追加」ボタンから新しいタスクを作成できます</p>
          )}
        </div>
      )}
    </div>
  );
}