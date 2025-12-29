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

/**
 * SSOT境界: 必須のActorIdを作る（イベント記録など、actorId必須操作で使用）
 * - 空文字/未定義を弾く
 * - 形式は ActorId の union によって静的に制約される（"system" / "user:*" / "client:*"）
 */
export function mustActorId(raw: string): ActorId {
  const v = (raw ?? "").trim();
  if (v.length === 0) {
    throw new Error("SSOT violation: actorId is required");
  }
  return v as ActorId;
}

/**
 * SSOT境界: Optional ActorId（UI側で取得できない場合は undefined）
 * - “必須操作”では mustActorId を使う
 * - “取得できないが表示だけしたい”などはこれ
 */
export function optionalActorId(raw?: string | null): ActorId | undefined {
  const v = (raw ?? "").trim();
  return v.length ? (v as ActorId) : undefined;
}
