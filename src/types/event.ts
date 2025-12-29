// Client Event Types
// ⚠️ 互換性レイヤー: 既存コードのimportを壊さないためのre-export
// 新規コードは src/core/modules/clients/domain/entities/clientEvent.ts を直接importすること

export {
  type ClientEventType,
  type ClientEvent,
  createClientEvent,
} from '../core/modules/clients/domain/entities/clientEvent';
