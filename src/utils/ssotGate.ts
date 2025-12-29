// src/utils/ssotGate.ts
import {
    normalizeClientStage,
    CLIENT_STAGE,
    type ClientStage,
  } from "../core/modules/clients/domain/constants/status";
  
  /**
   * UIで表示・条件分岐に使うステージは必ずSSOT（ClientStage）に正規化する。
   * ※ unknown(stage=null) は“保存禁止”なので、UI側も基本はガードして止める。
   */
  export function mustClientStage(input: string): ClientStage {
    const { stage, warnings } = normalizeClientStage(input);
    if (!stage) {
      // SSOT: unknownを保存/継続させないため、ここで止める
      throw new Error(`SSOT violation: unknown stage "${input}". ${warnings.join(" | ")}`);
    }
    return stage;
  }
  
  /** UIの表示だけで、落としたくない場合の安全版（最終的に0に寄せる） */
  export function safeClientStage(input: string): ClientStage {
    const { stage } = normalizeClientStage(input);
    return stage ?? CLIENT_STAGE.LEAD; // 表示の退避先（保存には使わない）
  }
  