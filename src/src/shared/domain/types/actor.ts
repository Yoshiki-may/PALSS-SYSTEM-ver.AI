// Actor Types
// Clean Architecture: Shared Domain Layer
// 依存: なし（共通の概念）

/**
 * Actor ID - 操作主体の識別子
 * 
 * - "system": システム自動処理
 * - "user:{userId}": 社内ユーザー（営業・ディレクター等）
 * - "client:{clientId}": クライアント入力（将来のヒアリング機能用）
 */
export type ActorId =
  | "system"
  | `user:${string}`
  | `client:${string}`;

/**
 * Actor情報の取得（表示用）
 * @param actorId - Actor ID
 * @returns 表示用のActor名
 */
export function getActorDisplayName(actorId: ActorId): string {
  if (actorId === "system") {
    return "システム";
  }
  
  if (actorId.startsWith("user:")) {
    const userId = actorId.substring(5);
    // TODO: 実際のユーザー名を取得するロジック
    return `ユーザー (${userId})`;
  }
  
  if (actorId.startsWith("client:")) {
    const clientId = actorId.substring(7);
    return `クライアント (${clientId})`;
  }
  
  return "不明";
}
