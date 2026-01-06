import { storage } from './storage';
import { DASHBOARD_PRESETS } from '../config/dashboardPresets';
import type { DashboardLayout } from '../types/dashboardLayout';
import type { MemberRole } from '../core/shared/domain/constants/memberRole';

const LAYOUT_KEY_PREFIX = 'palss_dashboard_layout_';

/**
 * ダッシュボードレイアウト保存・復元ユーティリティ
 */
export const dashboardLayoutUtil = {
  /**
   * レイアウトを保存
   */
  save(userId: string, layout: DashboardLayout): void {
    storage.set(`${LAYOUT_KEY_PREFIX}${userId}_${layout.role}`, layout);
  },

  /**
   * レイアウトを読み込み（カスタム優先、なければプリセット）
   */
  load(userId: string, role: MemberRole): DashboardLayout {
    const custom = storage.get<DashboardLayout>(`${LAYOUT_KEY_PREFIX}${userId}_${role}`);
    
    if (custom) {
      return custom;
    }

    // プリセットから初期生成
    const cards = DASHBOARD_PRESETS[role] || [];
    const now = new Date().toISOString();
    
    return {
      userId,
      role,
      preset: 'default',
      cards,
      createdAt: now,
      updatedAt: now,
    };
  },

  /**
   * プリセットにリセット
   */
  reset(userId: string, role: MemberRole): DashboardLayout {
    storage.remove(`${LAYOUT_KEY_PREFIX}${userId}_${role}`);
    return this.load(userId, role);
  }
};

