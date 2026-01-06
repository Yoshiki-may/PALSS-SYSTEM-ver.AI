import React, { useState, useEffect, useMemo } from 'react';
import { Settings2, RotateCcw, Save, X, Loader2, Plus } from 'lucide-react';
import { getCurrentUserContext, loadDashboardQueryInput, executeDashboardQuery } from '../../core/application';
import type { DashboardQueryOutput } from '../../core/application/query/DashboardQueryService';
import { dashboardLayoutUtil } from '../../utils/dashboardLayout';
import type { DashboardLayout, CardConfig, CardFilters } from '../../types/dashboardLayout';
import { CardGrid } from './CardGrid';
import { CardFilterBar } from './CardFilterBar';
import { DASHBOARD_CARD_CATALOG } from '../../config/dashboardCardCatalog';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';

interface DashboardContainerProps {
  onNavigate?: (view: string) => void;
}

/**
 * ダッシュボードカスタマイズのコンテナ
 * レイアウトの状態管理と編集UIを提供し、SSOTデータを各カードに供給する
 */
export function DashboardContainer({ onNavigate }: DashboardContainerProps) {
  const [layout, setLayout] = useState<DashboardLayout | null>(null);
  const [queryResult, setQueryResult] = useState<DashboardQueryOutput | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [tempCards, setTempCards] = useState<CardConfig[]>([]);
  const [globalFilters, setGlobalFilters] = useState<CardFilters>({ period: 'month', scope: 'mine' });
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);

  const availableCards = useMemo(() => {
    if (!layout) return [];
    return DASHBOARD_CARD_CATALOG.filter(entry => entry.roles.includes(layout.role));
  }, [layout]);

  const existingCardIds = new Set(tempCards.map(card => card.cardId));

  // 初期ロード（レイアウト + SSOTデータ）
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const user = getCurrentUserContext();
        if (user) {
          // レイアウトロード
          const loadedLayout = dashboardLayoutUtil.load(user.id, user.role);
          setLayout(loadedLayout);
          setTempCards([...loadedLayout.cards]);

          // SSOTデータ取得
          const input = await loadDashboardQueryInput({ 
            role: user.role, 
            userId: user.id 
          });
          const result = executeDashboardQuery(input);
          setQueryResult(result);
        }
      } catch (error) {
        console.error('[DashboardContainer] Failed to load dashboard data:', error);
        // エラー時はフォールバックするか、エラー状態を表示する
      } finally {
        setIsLoading(false);
      }
    };
    
    loadData();
  }, []);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
        <p className="text-sm text-muted-foreground">データを読み込んでいます...</p>
      </div>
    );
  }

  if (!layout || !queryResult) return null;

  const handleAddCard = (cardId: string) => {
    const entry = DASHBOARD_CARD_CATALOG.find(item => item.id === cardId);
    if (!entry) return;

    if (existingCardIds.has(entry.id)) {
      return;
    }

    const nextOrder = tempCards.length > 0
      ? Math.max(...tempCards.map(card => card.order)) + 1
      : 0;

    const nextCard: CardConfig = {
      cardId: entry.id,
      visible: true,
      order: nextOrder,
      size: entry.defaultSize,
      filters: entry.defaultFilters,
    };

    setTempCards(cards => [...cards, nextCard]);
  };

  // 編集開始
  const handleEditStart = () => {
    setTempCards([...layout.cards]);
    setIsEditMode(true);
  };

  // 編集キャンセル
  const handleEditCancel = () => {
    setIsEditMode(false);
    setTempCards([...layout.cards]);
  };

  // 保存
  const handleSave = () => {
    const updatedLayout: DashboardLayout = {
      ...layout,
      cards: tempCards,
      preset: 'custom',
      updatedAt: new Date().toISOString(),
    };
    dashboardLayoutUtil.save(layout.userId, updatedLayout);
    setLayout(updatedLayout);
    setIsEditMode(false);
  };

  // リセット
  const handleReset = () => {
    if (window.confirm('レイアウトを初期状態に戻しますか？')) {
      const defaultLayout = dashboardLayoutUtil.reset(layout.userId, layout.role);
      setLayout(defaultLayout);
      setTempCards([...defaultLayout.cards]);
      setIsEditMode(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* ツールバー */}
      <div className="flex items-center justify-between">
        {/* 左側: フィルタ（編集モードでない時のみ表示） */}
        {!isEditMode && (
          <CardFilterBar
            period={globalFilters.period || 'month'}
            scope={globalFilters.scope || 'mine'}
            onPeriodChange={(p) => setGlobalFilters(f => ({ ...f, period: p }))}
            onScopeChange={(s) => setGlobalFilters(f => ({ ...f, scope: s }))}
          />
        )}
        
        {/* 右側: 編集ボタン / 保存・キャンセル・リセット */}
        <div className="flex items-center gap-2 ml-auto">
          {isEditMode ? (
            <>
              <button
                onClick={() => setIsCatalogOpen(true)}
                className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-lg text-sm font-medium hover:bg-primary/20 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>カードを追加</span>
              </button>
              <button
                onClick={handleSave}
                className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
              >
                <Save className="w-4 h-4" />
                <span>レイアウトを保存</span>
              </button>
              <button
                onClick={handleEditCancel}
                className="flex items-center gap-2 px-4 py-2 bg-accent text-accent-foreground rounded-lg text-sm font-medium hover:bg-accent/80 transition-colors"
              >
                <X className="w-4 h-4" />
                <span>キャンセル</span>
              </button>
              <button
                onClick={handleReset}
                className="flex items-center gap-2 px-4 py-2 text-muted-foreground hover:text-foreground transition-colors text-sm"
              >
                <RotateCcw className="w-4 h-4" />
                <span>初期化</span>
              </button>
            </>
          ) : (
            <button
              onClick={handleEditStart}
              className="flex items-center gap-2 px-4 py-2 bg-accent text-accent-foreground rounded-lg text-sm font-medium hover:bg-accent/80 transition-colors shadow-sm"
            >
              <Settings2 className="w-4 h-4" />
              <span>ダッシュボードをカスタマイズ</span>
            </button>
          )}
        </div>
      </div>

      {/* カードグリッド */}
      <CardGrid 
        cards={isEditMode ? tempCards : layout.cards}
        isEditMode={isEditMode}
        onCardsChange={setTempCards}
        onNavigate={onNavigate}
        queryResult={queryResult}
      />

      <Dialog open={isCatalogOpen} onOpenChange={setIsCatalogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>カードを追加</DialogTitle>
            <DialogDescription>
              追加したいカードを選択してください。既に追加済みのカードは無効化されます。
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {availableCards.map(card => {
              const isAdded = existingCardIds.has(card.id);
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => handleAddCard(card.id)}
                  disabled={isAdded}
                  className={`rounded-xl border p-4 text-left transition-colors ${
                    isAdded
                      ? 'border-border bg-muted/40 text-muted-foreground cursor-not-allowed'
                      : 'border-border hover:border-primary/60 hover:bg-primary/5'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="text-sm font-medium text-card-foreground">{card.title}</div>
                      <div className="text-xs text-muted-foreground mt-1">{card.description}</div>
                    </div>
                    <span className="text-[10px] uppercase tracking-wide text-muted-foreground">{card.defaultSize}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

