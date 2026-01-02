import { useState, useEffect } from 'react';
import { Sparkles, ExternalLink, Copy, Check, Clock, AlertCircle } from 'lucide-react';
import { buildAIUrlGeneratedAtKey, buildLegacyAIUrlGeneratedAtKey } from '../core/infrastructure/persistence/localStorage/storageKeyBuilders';
import { issueAiPortalUrl } from '../utils/issueAiPortalUrl';

interface AIUrlSectionProps {
  clientId: string;
  onGenerateAIUrl?: () => void;
}

export function AIUrlSection({ clientId, onGenerateAIUrl }: AIUrlSectionProps) {
  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const [urlGeneratedAt, setUrlGeneratedAt] = useState<Date | null>(null);

  // P1-5: localStorage からURL生成日時を復元（リロード後も表示が一貫）
  useEffect(() => {
    const newKey = buildAIUrlGeneratedAtKey(clientId);
    const legacyKey = buildLegacyAIUrlGeneratedAtKey(clientId);
    
    // 新キー優先、無ければ旧キーを試す
    const savedNew = localStorage.getItem(newKey);
    const savedLegacy = localStorage.getItem(legacyKey);
    const saved = savedNew || savedLegacy;
    
    if (saved) {
      setUrlGeneratedAt(new Date(saved));
    }
  }, [clientId]);

  const handleGenerateAIUrl = async () => {
    try {
      const result = await issueAiPortalUrl(clientId, 'issue');
      setGeneratedUrl(result.url);
      
      const now = new Date();
      setUrlGeneratedAt(now);
      
      // P1-5: localStorage に保存（SSOT ではなく派生データとして扱う）
      const storageKey = buildAIUrlGeneratedAtKey(clientId);
      localStorage.setItem(storageKey, now.toISOString());
      
      if (onGenerateAIUrl) {
        onGenerateAIUrl();
      }
    } catch (error) {
      console.error('[AIUrlSection] Failed to issue AI URL:', error);
      alert('AI URLの発行に失敗しました。再度お試しください。');
    }
  };

  const handleCopyUrl = async () => {
    if (generatedUrl) {
      try {
        await navigator.clipboard.writeText(generatedUrl);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
      } catch (err) {
        console.error('Failed to copy:', err);
        // フォールバック: テキストエリアを使った古い方法
        try {
          const textArea = document.createElement('textarea');
          textArea.value = generatedUrl;
          textArea.style.position = 'fixed';
          textArea.style.left = '-999999px';
          document.body.appendChild(textArea);
          textArea.select();
          document.execCommand('copy');
          document.body.removeChild(textArea);
          setIsCopied(true);
          setTimeout(() => setIsCopied(false), 2000);
        } catch (fallbackErr) {
          console.error('Fallback copy failed:', fallbackErr);
          alert('コピーに失敗しました。手動でコピーしてください。');
        }
      }
    }
  };

  // 改善案 #5: 有効期限の計算
  const getExpirationInfo = () => {
    if (!urlGeneratedAt) return null;
    
    const expirationDate = new Date(urlGeneratedAt);
    expirationDate.setDate(expirationDate.getDate() + 7);
    
    const now = new Date();
    const daysRemaining = Math.ceil((expirationDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    const isExpiringSoon = daysRemaining <= 2;
    const isExpired = daysRemaining <= 0;
    
    return {
      expirationDate,
      daysRemaining,
      isExpiringSoon,
      isExpired
    };
  };

  const expirationInfo = getExpirationInfo();

  return (
    <div className="space-y-3">
      <button
        onClick={handleGenerateAIUrl}
        className="w-full px-6 py-4 bg-gradient-to-r from-primary to-primary/80 rounded-xl text-primary-foreground hover:shadow-lg hover:shadow-primary/20 transition-all flex items-center justify-center gap-3 group"
      >
        <Sparkles className="w-5 h-5 group-hover:scale-110 transition-transform" strokeWidth={2} />
        <span className="font-medium">PALSS AI ヒアリングURL発行</span>
        <ExternalLink className="w-4 h-4 opacity-70" strokeWidth={2} />
      </button>

      {/* Generated URL Display */}
      {generatedUrl && (
        <div className="bg-card border border-border rounded-xl p-4 shadow-sm animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground mb-1">生成されたヒアリングURL</p>
              <p className="text-sm text-foreground font-mono truncate">{generatedUrl}</p>
            </div>
            <button
              onClick={handleCopyUrl}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                isCopied
                  ? 'bg-chart-2/10 text-chart-2'
                  : 'bg-primary/10 text-primary hover:bg-primary/20'
              }`}
            >
              {isCopied ? (
                <>
                  <Check className="w-4 h-4" strokeWidth={2} />
                  <span className="text-sm font-medium">コピー完了</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" strokeWidth={2} />
                  <span className="text-sm font-medium">コピー</span>
                </>
              )}
            </button>
          </div>

          {/* 改善案 #5: 有効期限表示 */}
          {expirationInfo && (
            <div className="flex items-start gap-3 pt-3 border-t border-border">
              <div className={`flex items-center gap-2 text-xs ${
                expirationInfo.isExpired
                  ? 'text-red-600'
                  : expirationInfo.isExpiringSoon
                  ? 'text-amber-600'
                  : 'text-muted-foreground'
              }`}>
                {expirationInfo.isExpired || expirationInfo.isExpiringSoon ? (
                  <AlertCircle className="w-3.5 h-3.5" strokeWidth={2} />
                ) : (
                  <Clock className="w-3.5 h-3.5" strokeWidth={2} />
                )}
                <div>
                  {expirationInfo.isExpired ? (
                    <span className="font-medium">有効期限切れ</span>
                  ) : (
                    <>
                      <span>有効期限: 7日間</span>
                      <span className="ml-2">
                        （残り <span className="font-semibold">{expirationInfo.daysRemaining}日</span>）
                      </span>
                    </>
                  )}
                </div>
              </div>
              {expirationInfo.isExpiringSoon && !expirationInfo.isExpired && (
                <span className="text-xs text-amber-600 font-medium">
                  まもなく期限切れ
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

