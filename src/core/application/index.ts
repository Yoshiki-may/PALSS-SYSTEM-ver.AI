// Application層 export集約
// UI層（components/）からは ../../core/application でimport可能に
// 相対パスでcore/を跨ぐimportを避けるため、ここで集約

// Query Service
export { 
  executeDashboardQuery,
  type DashboardQueryInput,
  type DashboardQueryOutput,
  type AlertItem,
  type AlertSeverity,
} from './query/DashboardQueryService';

export { getClientEvents } from './query/getClientEvents';
export { loadDashboardQueryInput, type LoadDashboardQueryInputParams } from './query/loadDashboardQueryInput';

// Organization Query Service（RM-ORG-001）
export {
  executeOrganizationQuery,
  type OrganizationQueryInput,
  type OrganizationQueryOutput,
  type OrganizationKPIs,
} from './query/OrganizationQueryService';

export { loadOrganizationQueryInput } from './query/loadOrganizationQueryInput'; // RM-ORG-001 Step B

// Auth helper
export { getCurrentUserContext, type UserContext } from './auth/getCurrentUserContext';
