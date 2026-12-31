/**
 * 진단 규칙 엔진 (순수 함수).
 *
 * (인식 카테고리 + 선택 증상) → {@link DiagnosisResult} 를 결정적으로 산출한다.
 * React·DOM·모델에 의존하지 않으며, Math.random·Date.now 등 비결정 요소를 쓰지 않는다.
 * 미지 입력·매칭 실패 시에도 throw 하지 않고 폴백 결과를 반환한다.
 */

import type {
  DiagnosisInput,
  DiagnosisResult,
  RepairDifficulty,
  RepairRule,
} from "../types";
import { REPAIR_RULES, FALLBACK_RULE } from "../data/repairRules";

/**
 * 이 값 미만의 수리 가능성(%)이면 전문가 수리를 권장한다.
 * (난이도가 hard 인 경우에도 전문가 권장)
 */
export const LOW_PROBABILITY_THRESHOLD = 40;

/** 난이도 비교용 순위 (높을수록 어려움). */
const DIFFICULTY_RANK: Record<RepairDifficulty, number> = {
  easy: 0,
  medium: 1,
  hard: 2,
};

/** 값을 [min, max] 범위로 제한한다. */
function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** 순서를 유지하며 중복을 제거한다. */
function dedupe(values: string[]): string[] {
  return [...new Set(values)];
}

/**
 * 입력 카테고리 + 선택 증상에 매칭되는 규칙 행들을 찾는다.
 * 다른 카테고리의 증상·미지의 증상 id 는 자연히 제외된다.
 */
function matchRules(input: DiagnosisInput): RepairRule[] {
  const selected = new Set(input.symptomIds);
  return REPAIR_RULES.filter(
    (rule) =>
      rule.category === input.item.category &&
      rule.symptomIds.some((id) => selected.has(id)),
  );
}

/** 매칭 실패·미지 입력 시 폴백 결과를 조립한다. */
function fallbackResult(input: DiagnosisInput): DiagnosisResult {
  return {
    productName: input.item.displayName,
    likelyCauses: [...FALLBACK_RULE.likelyCauses],
    repairProbability: clamp(Math.round(FALLBACK_RULE.repairProbability), 0, 100),
    estimatedCost: { ...FALLBACK_RULE.estimatedCost },
    difficulty: FALLBACK_RULE.difficulty,
    tools: [...FALLBACK_RULE.tools],
    repairMethod: [...FALLBACK_RULE.repairMethod],
    recommendation: FALLBACK_RULE.recommendation,
    isEstimate: true,
  };
}

/**
 * 진단을 수행한다.
 * @returns 모든 필드가 채워진 결정적 진단 결과. 입력이 미지여도 throw 하지 않는다.
 */
export function diagnose(input: DiagnosisInput): DiagnosisResult {
  if (input.item.category === "unknown") {
    return fallbackResult(input);
  }

  const rules = matchRules(input);
  if (rules.length === 0) {
    return fallbackResult(input);
  }

  // 수리 가능성: 매칭 규칙 기여도의 평균(정수)으로 합성 → 자연히 0~100 범위.
  const avgProbability =
    rules.reduce((sum, r) => sum + r.repairProbability, 0) / rules.length;
  const repairProbability = clamp(Math.round(avgProbability), 0, 100);

  // 비용: min 은 min 합, max 는 max 합. 각 행이 min<=max 이므로 합도 min<=max.
  const costMin = rules.reduce((sum, r) => sum + r.estimatedCost.min, 0);
  const costMax = rules.reduce((sum, r) => sum + r.estimatedCost.max, 0);

  // 난이도: 매칭 규칙 중 가장 높은 난이도.
  const difficulty = rules.reduce<RepairDifficulty>(
    (hardest, r) =>
      DIFFICULTY_RANK[r.difficulty] > DIFFICULTY_RANK[hardest] ? r.difficulty : hardest,
    "easy",
  );

  const likelyCauses = dedupe(rules.flatMap((r) => r.likelyCauses));
  const tools = dedupe(rules.flatMap((r) => r.tools));
  const repairMethod = dedupe(rules.flatMap((r) => r.repairMethod));

  const recommendation =
    difficulty === "hard" || repairProbability < LOW_PROBABILITY_THRESHOLD
      ? "professional"
      : "diy";

  return {
    productName: input.item.displayName,
    likelyCauses,
    repairProbability,
    estimatedCost: { min: costMin, max: costMax, currency: "KRW" },
    difficulty,
    tools,
    repairMethod,
    recommendation,
    isEstimate: true,
  };
}
