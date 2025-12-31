// autoPullState.ts
// Phase 8.5: Incremental Pull状態管理
// テーブル別にlastPulledAtを保存・管理

import { storage } from './storage';

const STATE_KEY = 'palss_autopull_state_v1';

// テーブル別Pull状態
export interface TablePullState {
  lastPulledAt: string | null; // 最後に差分取得した時刻（ISO 8601）
  lastFullPulledAt: string | null; // 最後に全件取得した時刻（ISO 8601）
  lastError?: string; // 最後のエラー
  emptyPulls?: number; // 連続0件の回数
}

// autoPull全体の状態
export interface AutoPullState {
  tables: {
    clients: TablePullState;
    tasks: TablePullState;
    approvals: TablePullState;
    comments: TablePullState;
    contracts: TablePullState;
    notifications: TablePullState;
  };
}

// デフォルト状態
function getDefaultState(): AutoPullState {
  return {
    tables: {
      clients: { lastPulledAt: null, lastFullPulledAt: null, emptyPulls: 0 },
      tasks: { lastPulledAt: null, lastFullPulledAt: null, emptyPulls: 0 },
      approvals: { lastPulledAt: null, lastFullPulledAt: null, emptyPulls: 0 },
      comments: { lastPulledAt: null, lastFullPulledAt: null, emptyPulls: 0 },
      contracts: { lastPulledAt: null, lastFullPulledAt: null, emptyPulls: 0 },
      notifications: { lastPulledAt: null, lastFullPulledAt: null, emptyPulls: 0 }
    }
  };
}

// 状態取得
export function getAutoPullState(): AutoPullState {
  const state = storage.get<AutoPullState>(STATE_KEY);
  return state || getDefaultState();
}

// 状態保存
export function setAutoPullState(state: AutoPullState): void {
  storage.set(STATE_KEY, state);
}

function isValidTimestamp(value: string | null): boolean {
  if (!value) return false;
  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) return false;
  const now = Date.now();
  return parsed <= now + 60000;
}

// テーブル別lastPulledAt取得
export function getLastPulledAt(table: keyof AutoPullState['tables']): string | null {
  const state = getAutoPullState();
  return state.tables[table].lastPulledAt;
}

// テーブル別lastPulledAt更新（成功時のみ）
export function setLastPulledAt(table: keyof AutoPullState['tables'], timestamp: string): void {
  const state = getAutoPullState();
  state.tables[table].lastPulledAt = timestamp;
  state.tables[table].lastError = undefined;
  state.tables[table].emptyPulls = 0;
  setAutoPullState(state);
}

// テーブル別lastFullPulledAt更新（全件取得時のみ）
export function setLastFullPulledAt(table: keyof AutoPullState['tables'], timestamp: string): void {
  const state = getAutoPullState();
  state.tables[table].lastFullPulledAt = timestamp;
  state.tables[table].lastPulledAt = timestamp;
  state.tables[table].lastError = undefined;
  state.tables[table].emptyPulls = 0;
  setAutoPullState(state);
}

// エラー記録
export function setTableError(table: keyof AutoPullState['tables'], error: string): void {
  const state = getAutoPullState();
  state.tables[table].lastError = error;
  setAutoPullState(state);
}

// 状態リセット（Full Pullを強制）
export function resetTableState(table: keyof AutoPullState['tables']): void {
  const state = getAutoPullState();
  state.tables[table] = { lastPulledAt: null, lastFullPulledAt: null, emptyPulls: 0 };
  setAutoPullState(state);
}

export function incrementEmptyPulls(table: keyof AutoPullState['tables']): number {
  const state = getAutoPullState();
  const current = state.tables[table].emptyPulls || 0;
  state.tables[table].emptyPulls = current + 1;
  setAutoPullState(state);
  return state.tables[table].emptyPulls || 0;
}

export function resetEmptyPulls(table: keyof AutoPullState['tables']): void {
  const state = getAutoPullState();
  state.tables[table].emptyPulls = 0;
  setAutoPullState(state);
}

// 全テーブル状態リセット
export function resetAllTableStates(): void {
  setAutoPullState(getDefaultState());
}

// Full Pull判定
export function shouldFullPull(table: keyof AutoPullState['tables']): boolean {
  const lastPulledAt = getLastPulledAt(table);
  return !isValidTimestamp(lastPulledAt);
}
