import React from 'react';
import type { CardConfig } from '../../types/dashboardLayout';
import { CardRegistry } from './CardRegistry';
import { EyeOff, Maximize2, Minimize2, GripVertical } from 'lucide-react';
import type { DashboardQueryOutput } from '../../core/application/query/DashboardQueryService';

// DnD Kit imports
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface CardGridProps {
  cards: CardConfig[];
  isEditMode: boolean;
  onCardsChange: (cards: CardConfig[]) => void;
  onNavigate?: (view: string) => void;
  queryResult: DashboardQueryOutput;
}

/**
 * 個別カードのソート可能コンポーネント
 */
function SortableCard({ 
  card, 
  isEditMode, 
  onResize, 
  onToggleVisibility, 
  onNavigate, 
  queryResult 
}: { 
  card: CardConfig; 
  isEditMode: boolean;
  onResize: (id: string) => void;
  onToggleVisibility: (id: string) => void;
  onNavigate?: (view: string) => void;
  queryResult: DashboardQueryOutput;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: card.cardId, disabled: !isEditMode });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 0,
    opacity: isDragging ? 0.8 : 1,
  };

  const sizeClasses = {
    S: 'col-span-1 aspect-square min-h-[220px]',
    M: 'col-span-2 aspect-[1.618/1] min-h-[356px]',
    L: 'col-span-3 min-h-[576px]',
  };

          return (
            <div 
              ref={setNodeRef}
              style={style}
              className={`${sizeClasses[card.size]} relative group ${!card.visible ? 'opacity-50 grayscale' : ''}`}
            >
              {/* カード本体 */}
              <CardRegistry 
                cardId={card.cardId} 
                size={card.size} 
                filters={card.filters}
                onNavigate={onNavigate}
                queryResult={queryResult}
              />

              {/* 編集用オーバーレイ */}
              {isEditMode && (
                <div className="absolute inset-0 bg-background/80 backdrop-blur-[2px] border-2 border-dashed border-primary/50 rounded-2xl flex items-center justify-center gap-4 opacity-0 group-hover:opacity-100 transition-all z-10 animate-in fade-in duration-200">
                  {/* ドラッグハンドル */}
                  <div 
                    {...attributes} 
                    {...listeners}
                    className="p-3 bg-card border border-border rounded-full cursor-grab hover:bg-accent hover:text-accent-foreground shadow-sm active:cursor-grabbing transition-colors"
                    title="ドラッグして移動"
                  >
                    <GripVertical className="w-5 h-5 text-muted-foreground" />
                  </div>

                  {/* サイズ変更 */}
                  <button
                    onClick={() => onResize(card.cardId)}
                    className="p-3 bg-card border border-border rounded-full hover:bg-accent hover:text-accent-foreground shadow-sm transition-transform hover:scale-105"
                    title="サイズ変更 (S/M/L)"
                  >
                    {card.size === 'L' ? <Minimize2 className="w-5 h-5 text-muted-foreground" /> : <Maximize2 className="w-5 h-5 text-muted-foreground" />}
                  </button>

                  {/* 表示切替 */}
                  <button
                    onClick={() => onToggleVisibility(card.cardId)}
                    className={`p-3 bg-card border border-border rounded-full hover:bg-accent hover:text-accent-foreground shadow-sm transition-transform hover:scale-105 ${!card.visible ? 'text-primary border-primary bg-primary/5' : ''}`}
                    title={card.visible ? '非表示にする' : '表示する'}
                  >
                    <EyeOff className={`w-5 h-5 ${!card.visible ? 'text-primary' : 'text-muted-foreground'}`} />
                  </button>
                </div>
              )}
            </div>
          );
}

/**
 * カードグリッドレンダラー (P0: DnD & Resize 実装)
 * レスポンシブなグリッド配置と、ドラッグ&ドロップ・サイズ変更機能を提供する
 */
export function CardGrid({ cards, isEditMode, onCardsChange, onNavigate, queryResult }: CardGridProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // 誤クリック防止
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // 表示順にソートされた現在のカードリスト
  const sortedCards = [...cards].sort((a, b) => a.order - b.order);

  // ドラッグ終了時の処理
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = sortedCards.findIndex((c) => c.cardId === active.id);
      const newIndex = sortedCards.findIndex((c) => c.cardId === over.id);

      const newSorted = arrayMove(sortedCards, oldIndex, newIndex);
      // orderプロパティをインデックスに基づいて更新
      const updated = newSorted.map((c, i) => ({ ...c, order: i }));
      
      onCardsChange(updated);
    }
  };

  // サイズ変更
  const handleResize = (cardId: string) => {
    const sizes: ('S' | 'M' | 'L')[] = ['S', 'M', 'L'];
    const updated = cards.map(c => {
      if (c.cardId === cardId) {
        const currentIndex = sizes.indexOf(c.size);
        const nextSize = sizes[(currentIndex + 1) % sizes.length];
        return { ...c, size: nextSize };
      }
      return c;
    });
    onCardsChange(updated);
  };

  // 表示切り替え
  const handleToggleVisibility = (cardId: string) => {
    const updated = cards.map(c => 
      c.cardId === cardId ? { ...c, visible: !c.visible } : c
    );
    onCardsChange(updated);
  };

  return (
    <DndContext 
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext 
        items={sortedCards.map(c => c.cardId)}
        strategy={rectSortingStrategy}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedCards.map((card) => {
            // 非表示かつ編集モードでない場合はレンダリングしない
            if (!card.visible && !isEditMode) return null;

            return (
              <SortableCard
                key={card.cardId}
                card={card}
                isEditMode={isEditMode}
                onResize={handleResize}
                onToggleVisibility={handleToggleVisibility}
                onNavigate={onNavigate}
                queryResult={queryResult}
              />
            );
          })}
        </div>
      </SortableContext>
    </DndContext>
  );
}

