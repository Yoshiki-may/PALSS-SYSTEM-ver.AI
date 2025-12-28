// LocalStorage utility functions with type safety
// ⚠️ 互換性レイヤー: 既存コードのimportを壊さないためのre-export
// 新規コードは src/infrastructure/persistence/localStorage/storage.ts を直接importすること

export {
  storage,
  STORAGE_KEYS,
} from '../src/infrastructure/persistence/localStorage/storage';
