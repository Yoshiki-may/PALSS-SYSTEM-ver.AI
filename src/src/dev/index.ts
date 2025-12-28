// PALSS SYSTEM — Dev Module Entry Point
// Mode A: Dev tooling の単一エントリーポイント（re-export）

/**
 * Dev Feature Flags
 */
export { isDevMode, setDevMode } from './flags';

/**
 * Test Data Generator (QAPanel用)
 */
export {
  generateStagnantTask,
  generateOverdueTask,
  generateNormalTask,
  generateNoReplyComment,
  generateTeamReply,
  generateUpcomingRenewalContract,
  generateDistantRenewalContract,
  generateOnTimeCompletedTask,
  generateOverdueCompletedTask
} from './testData/testDataGenerator';
