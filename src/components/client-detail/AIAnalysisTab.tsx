import { useState } from 'react';
import { 
  Sparkles, 
  FileText, 
  Lightbulb, 
  BarChart3, 
  Clock,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  CheckCircle2
} from 'lucide-react';
import { buildAIOutputsKey, buildLegacyAIOutputsKey } from '../../core/infrastructure/persistence/localStorage/storageKeyBuilders';

// AI出力結果の型定義
export interface AIOutputResult {
  id: string;
  featureId: string;
  featureName: string;
  clientId: string;
  clientName: string;
  generatedAt: string;
  sections: {
    id: string;
    title: string;
    content: string;
  }[];
  color: string;
}

interface AIAnalysisTabProps {
  clientId: string;
  clientName: string;
  onGenerateNew: () => void;
}

// AI機能の設定
const featureConfig: { [key: string]: { name: string; color: string; icon: any } } = {
  research: { name: '企業リサーチ', color: '#3B82F6', icon: BarChart3 },
  proposal: { name: '提案ドラフト作成', color: '#0C8A5F', icon: FileText },
  negotiation: { name: 'アイデア作成', color: '#F59E0B', icon: Lightbulb },
  report: { name: 'レポート作成', color: '#A855F7', icon: FileText },
  content: { name: 'コンテンツ制作支援', color: '#A855F7', icon: Sparkles },
  optimization: { name: 'プロジェクト最適化', color: '#3B82F6', icon: BarChart3 },
  quality: { name: 'クオリティチェック', color: '#EF4444', icon: CheckCircle2 },
  analysis: { name: 'パフォーマンス分析', color: '#0C8A5F', icon: BarChart3 },
};

export function AIAnalysisTab({ clientId, clientName, onGenerateNew }: AIAnalysisTabProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  // LocalStorageからAI出力結果を取得（新キー優先、旧キーをフォールバック）
  const getStoredResults = (): AIOutputResult[] => {
    try {
      const newKey = buildAIOutputsKey(clientId);
      const legacyKey = buildLegacyAIOutputsKey(clientId);
      
      // 新キーを優先、無ければ旧キーを試す
      const storedNew = localStorage.getItem(newKey);
      const storedLegacy = localStorage.getItem(legacyKey);
      const stored = storedNew || storedLegacy;
      
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to load AI outputs:', error);
      return [];
    }
  };

  const results = getStoredResults();

  const toggleExpand = (id: string) => {
    setExpandedIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const handleCopy = (sectionId: string, content: string) => {
    navigator.clipboard.writeText(content);
    setCopiedSection(sectionId);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const handleDownload = (result: AIOutputResult) => {
    // テキストファイルとしてダウンロード
    const content = result.sections
      .map(section => `## ${section.title}\n\n${section.content}`)
      .join('\n\n---\n\n');
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${result.featureName}_${result.generatedAt}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // 日付を相対表示に変換
  const formatRelativeTime = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins}分前`;
    if (diffHours < 24) return `${diffHours}時間前`;
    if (diffDays < 7) return `${diffDays}日前`;
    return date.toLocaleDateString('ja-JP');
  };

  if (results.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center mb-6">
          <Sparkles className="w-10 h-10 text-primary" strokeWidth={1.5} />
        </div>
        <h3 className="text-[18px] text-card-foreground mb-3">AI分析結果はまだありません</h3>
        <p className="text-[14px] text-muted-foreground mb-6 text-center max-w-md">
          PALSS AI SYSTEMで生成したレポートや分析結果がここに保存されます。
        </p>
        <button
          onClick={onGenerateNew}
          className="px-5 py-2.5 bg-primary text-primary-foreground rounded-full text-[14px] hover:bg-primary/90 transition-all flex items-center gap-2 shadow-sm"
        >
          <Sparkles className="w-4 h-4" strokeWidth={2} />
          AI分析を開始
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-[18px] text-card-foreground mb-1">AI分析結果</h3>
          <p className="text-[13px] text-muted-foreground">
            {results.length}件の分析レポートが保存されています
          </p>
        </div>
        <button
          onClick={onGenerateNew}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-full text-[13px] hover:bg-primary/90 transition-all flex items-center gap-2"
        >
          <Sparkles className="w-4 h-4" strokeWidth={2} />
          新規分析
        </button>
      </div>

      {/* Results Grid */}
      <div className="space-y-4">
        {results.map((result) => {
          const config = featureConfig[result.featureId] || featureConfig.research;
          const Icon = config.icon;
          const isExpanded = expandedIds.has(result.id);

          return (
            <div
              key={result.id}
              className="bg-card rounded-2xl border border-border overflow-hidden hover:border-primary/50 transition-colors"
            >
              {/* Header */}
              <div className="p-5 border-b border-border">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${config.color}15` }}
                    >
                      <Icon className="w-6 h-6" style={{ color: config.color }} strokeWidth={2} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-[16px] text-card-foreground mb-1">{result.featureName}</h4>
                      <div className="flex items-center gap-3 text-[12px] text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" strokeWidth={2} />
                          {formatRelativeTime(result.generatedAt)}
                        </div>
                        <span>•</span>
                        <span>{result.sections.length}セクション</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleDownload(result)}
                      className="p-2 bg-muted/50 rounded-lg hover:bg-muted transition-colors"
                      title="ダウンロード"
                    >
                      <Download className="w-4 h-4 text-muted-foreground" strokeWidth={2} />
                    </button>
                    <button
                      onClick={() => toggleExpand(result.id)}
                      className="p-2 bg-primary/10 rounded-lg hover:bg-primary/20 transition-colors"
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-primary" strokeWidth={2} />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-primary" strokeWidth={2} />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Expanded Content */}
              {isExpanded && (
                <div className="p-5 space-y-4 bg-muted/30">
                  {result.sections.map((section) => (
                    <div
                      key={section.id}
                      className="bg-card rounded-xl p-4 border border-border"
                    >
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <h5 className="text-[14px] text-card-foreground">{section.title}</h5>
                        <button
                          onClick={() => handleCopy(`${result.id}-${section.id}`, section.content)}
                          className="p-1.5 bg-muted/50 rounded-lg hover:bg-muted transition-colors shrink-0"
                          title="コピー"
                        >
                          {copiedSection === `${result.id}-${section.id}` ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-green-600" strokeWidth={2} />
                          ) : (
                            <Copy className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={2} />
                          )}
                        </button>
                      </div>
                      <pre className="whitespace-pre-wrap text-[13px] text-muted-foreground leading-relaxed font-sans">
                        {section.content}
                      </pre>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}