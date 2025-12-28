// Mock Client Event Repository Implementation
// ⚠️ 互換性レイヤー: 既存コードのimportを壊さないためのre-export
// 新規コードは src/infrastructure/persistence/localStorage/LocalStorageClientEventRepository.ts を直接importすること

export { LocalStorageClientEventRepository as MockClientEventRepository } from '../src/infrastructure/persistence/localStorage/LocalStorageClientEventRepository';
