import { storage, STORAGE_KEYS } from './storage';
import { migrateClientCache } from './clientData';

const CACHE_VERSION = '2025-12-31';

export function ensureCacheVersion(): void {
  const current = storage.get<string>(STORAGE_KEYS.CACHE_VERSION) || '';
  if (current === CACHE_VERSION) {
    return;
  }

  const report: string[] = [];
  const clientMigration = migrateClientCache();
  report.push(
    `clients: migrated=${clientMigration.migrated} dropped=${clientMigration.dropped} count=${clientMigration.count}`
  );

  storage.set(STORAGE_KEYS.CACHE_VERSION, CACHE_VERSION);

  const history = storage.get<string[]>(STORAGE_KEYS.MIGRATION_REPORTS) || [];
  storage.set(STORAGE_KEYS.MIGRATION_REPORTS, [...history, ...report]);
}
