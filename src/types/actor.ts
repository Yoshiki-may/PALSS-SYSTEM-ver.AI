// Actor Types
// ⚠️ 互換性レイヤー: 既存コードのimportを壊さないためのre-export
// 新規コードは src/core/shared/domain/types/actor.ts を直接importすること

export {
  type ActorId,
  getActorDisplayName,
  mustActorId,
  optionalActorId,
} from "../core/shared/domain/types/actor";
