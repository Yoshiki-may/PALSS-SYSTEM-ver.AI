// OrganizationQueryService — Executive全社KPI Query統一SSOT
// Mode A: RM-ORG-001（Executive KPI正本化）
// Last updated: 2025-12-28
// Reference: docs/METRICS_CATALOG.md Section 7（Executive KPIs）

import { CLIENT_STAGE, type ClientStage } from '../../modules/clients/domain/constants/status';
import type { ClientBasicInfo } from '../../../utils/clientData';
import type { Contract } from '../../../utils/contractData';
import type { AlertItem } from './DashboardQueryService';

/**
 * OrganizationQueryInput — Executive全社KPI入力
 */
export interface OrganizationQueryInput {
  now?: Date; // デフォルト: new Date()
  clients: ClientBasicInfo[];
  contracts: Contract[];
}

/**
 * OrganizationKPIs — Executive全社KPI出力
 */
export interface OrganizationKPIs {
  totalActiveClients: number; // E-001: 全社アクティブクライアント数
  totalContractedClients: number; // E-002: 全社契約済みクライアント数
  totalMrrActual: number; // E-010: 全社確定MRR
  totalMrrForecast: number; // E-011: 全社見込みMRR
  newClientsThisMonth: number; // E-020: 今月の新規クライアント数
  totalClientCount: number; // E-030: 全社クライアント総数
  stageDistribution: Record<ClientStage, number>; // E-040: 全社stage分布
}

/**
 * OrganizationQueryOutput — Executive全社Query出力
 */
export interface OrganizationQueryOutput {
  kpis: OrganizationKPIs;
  alerts?: AlertItem[]; // 全社alerts（後で拡張）
}

/**
 * executeOrganizationQuery — Executive全社Query実行
 * 
 * @description
 * Executive role向けに全社KPIを計算します。
 * OwnershipPolicyは適用せず、全Clientを可視範囲とします。
 * 
 * @param input - OrganizationQueryInput
 * @returns OrganizationQueryOutput
 */
export function executeOrganizationQuery(input: OrganizationQueryInput): OrganizationQueryOutput {
  const { now = new Date(), clients, contracts } = input;

  // ========================================
  // KPI計算（E-xxx）
  // ========================================

  // E-001: Total active clients（全社アクティブクライアント数）
  const activeContracts = contracts.filter(c => c.status === CLIENT_STAGE.ACTIVE);
  const totalActiveClients = activeContracts.length;

  // E-002: Total contracted clients（全社契約済みクライアント数）
  const contractedContracts = contracts.filter(c => c.status === CLIENT_STAGE.CONTRACTED);
  const totalContractedClients = contractedContracts.length;

  // E-010: Total MRR actual（全社確定MRR）
  const totalMrrActual = activeContracts.reduce((sum, c) => sum + (c.monthlyFee || 0), 0);

  // E-011: Total MRR forecast（全社見込みMRR）
  const forecastContracts = contracts.filter(
    c => c.status === CLIENT_STAGE.ACTIVE || c.status === CLIENT_STAGE.CONTRACTED
  );
  const totalMrrForecast = forecastContracts.reduce((sum, c) => sum + (c.monthlyFee || 0), 0);

  // E-020: New clients this month（今月の新規クライアント数）
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const newClientsThisMonth = clients.filter(c => {
    const createdDate = new Date(c.createdAt || Date.now());
    return createdDate >= monthStart && createdDate <= now;
  }).length;

  // E-030: Total client count（全社クライアント総数）
  const totalClientCount = clients.length;

  // E-040: Stage distribution（全社stage分布）
  // ✅ Hotfix: SSOT動的生成（存在しないキー参照を排除）
  const stageDistribution = (Object.values(CLIENT_STAGE) as ClientStage[]).reduce(
    (acc, stage) => {
      acc[stage] = 0;
      return acc;
    },
    {} as Record<ClientStage, number>
  );

  contracts.forEach(c => {
    if (c.status && stageDistribution[c.status] !== undefined) {
      stageDistribution[c.status]++;
    }
  });

  const kpis: OrganizationKPIs = {
    totalActiveClients,
    totalContractedClients,
    totalMrrActual,
    totalMrrForecast,
    newClientsThisMonth,
    totalClientCount,
    stageDistribution,
  };

  // ========================================
  // Alerts（後で拡張）
  // ========================================
  const alerts: AlertItem[] = [];

  return {
    kpis,
    alerts,
  };
}