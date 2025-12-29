// Client Usecase
// ⚠️ 互換性レイヤー: 既存コードのimportを壊さないためのre-export
// 新規コードは src/core/modules/clients/application/usecases/ClientUsecase.ts を直接importすること

export {
  type IClientUsecase,
  ClientUsecase,
} from '../core/modules/clients/application/usecases/ClientUsecase';
