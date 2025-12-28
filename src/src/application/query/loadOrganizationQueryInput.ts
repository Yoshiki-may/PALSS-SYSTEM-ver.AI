// loadOrganizationQueryInput — UI→Infrastructure直import回避のためのhelper
// RM-ORG-001 Step B: ExecutiveDashboard用データ取得
// Last updated: 2025-12-28

import { getAllClients } from '../../../utils/clientData';
import { getAllContracts } from '../../../utils/contractData';
import type { OrganizationQueryInput } from './OrganizationQueryService';

/**
 * loadOrganizationQueryInput — OrganizationQueryServiceの入力データを組み立てる
 * 
 * @description
 * UIがutils/clientData、utils/contractDataを直接importしないように、
 * Application層でデータ取得を隠蔽します。
 * 
 * @returns OrganizationQueryInput
 */
export function loadOrganizationQueryInput(): OrganizationQueryInput {
  const clients = getAllClients();
  const contracts = getAllContracts();
  
  return {
    now: new Date(),
    clients,
    contracts,
  };
}
