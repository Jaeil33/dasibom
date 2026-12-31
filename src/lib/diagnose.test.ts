import { describe, it, expect } from "vitest";
import { diagnose, LOW_PROBABILITY_THRESHOLD } from "./diagnose";
import type { DiagnosisInput, RecognizedItem } from "../types";

function makeItem(overrides: Partial<RecognizedItem> = {}): RecognizedItem {
  return {
    category: "smartphone",
    labelRaw: "cellular telephone",
    displayName: "스마트폰",
    confidence: 0.9,
    ...overrides,
  };
}

describe("diagnose", () => {
  it("단일 증상 조합에서 DiagnosisResult 의 모든 필드를 채운다", () => {
    const input: DiagnosisInput = {
      item: makeItem(),
      symptomIds: ["smartphone-cracked-screen"],
    };
    const result = diagnose(input);

    expect(result.productName).toBe("스마트폰");
    expect(result.likelyCauses.length).toBeGreaterThan(0);
    expect(Number.isInteger(result.repairProbability)).toBe(true);
    expect(result.estimatedCost.currency).toBe("KRW");
    expect(["easy", "medium", "hard"]).toContain(result.difficulty);
    expect(result.tools.length).toBeGreaterThan(0);
    expect(result.repairMethod.length).toBeGreaterThan(0);
    expect(["diy", "professional"]).toContain(result.recommendation);
    expect(result.isEstimate).toBe(true);
  });

  it("repairProbability 는 항상 0~100 정수로 clamp 된다", () => {
    const categories: DiagnosisInput[] = [
      { item: makeItem(), symptomIds: ["smartphone-cracked-screen", "smartphone-no-power"] },
      { item: makeItem({ category: "chair", displayName: "의자" }), symptomIds: ["chair-wobbly-leg"] },
      { item: makeItem({ category: "fan", displayName: "선풍기" }), symptomIds: ["fan-noisy", "fan-weak-wind"] },
    ];
    for (const input of categories) {
      const { repairProbability } = diagnose(input);
      expect(repairProbability).toBeGreaterThanOrEqual(0);
      expect(repairProbability).toBeLessThanOrEqual(100);
      expect(Number.isInteger(repairProbability)).toBe(true);
    }
  });

  it("estimatedCost 는 min <= max 를 보장한다", () => {
    const input: DiagnosisInput = {
      item: makeItem(),
      symptomIds: ["smartphone-cracked-screen", "smartphone-battery-drain", "smartphone-no-charge"],
    };
    const { estimatedCost } = diagnose(input);
    expect(estimatedCost.min).toBeLessThanOrEqual(estimatedCost.max);
    expect(estimatedCost.min).toBeGreaterThanOrEqual(0);
  });

  it("여러 증상의 비용을 합성한다 (min 합/max 합)", () => {
    const single = diagnose({ item: makeItem(), symptomIds: ["smartphone-cracked-screen"] });
    const dual = diagnose({
      item: makeItem(),
      symptomIds: ["smartphone-cracked-screen", "smartphone-battery-drain"],
    });
    expect(dual.estimatedCost.max).toBeGreaterThanOrEqual(single.estimatedCost.max);
  });

  it("tools·repairMethod 를 중복 제거하여 합친다", () => {
    const input: DiagnosisInput = {
      item: makeItem({ category: "fan", displayName: "선풍기" }),
      symptomIds: ["fan-noisy", "fan-weak-wind"],
    };
    const { tools, repairMethod } = diagnose(input);
    expect(new Set(tools).size).toBe(tools.length);
    expect(new Set(repairMethod).size).toBe(repairMethod.length);
  });

  it("difficulty 는 매칭 규칙 중 가장 높은 난이도를 택한다", () => {
    // cracked-screen=hard, battery-drain=medium → hard
    const result = diagnose({
      item: makeItem(),
      symptomIds: ["smartphone-battery-drain", "smartphone-cracked-screen"],
    });
    expect(result.difficulty).toBe("hard");
  });

  it("난이도 hard 이면 professional 을 권장한다", () => {
    const result = diagnose({ item: makeItem(), symptomIds: ["smartphone-cracked-screen"] });
    expect(result.difficulty).toBe("hard");
    expect(result.recommendation).toBe("professional");
  });

  it("repairProbability 가 임계값 미만이면 professional 을 권장한다", () => {
    const result = diagnose({ item: makeItem(), symptomIds: ["smartphone-no-power"] });
    if (result.repairProbability < LOW_PROBABILITY_THRESHOLD || result.difficulty === "hard") {
      expect(result.recommendation).toBe("professional");
    }
  });

  it("쉬운 고수리율 증상은 diy 를 권장한다", () => {
    const result = diagnose({
      item: makeItem({ category: "chair", displayName: "의자" }),
      symptomIds: ["chair-wobbly-leg"],
    });
    expect(result.difficulty).toBe("easy");
    expect(result.recommendation).toBe("diy");
  });

  it("동일 입력에 동일 출력 (결정성)", () => {
    const input: DiagnosisInput = {
      item: makeItem({ category: "laptop", displayName: "노트북" }),
      symptomIds: ["laptop-overheating", "laptop-battery-drain"],
    };
    expect(diagnose(input)).toEqual(diagnose(input));
  });

  it("unknown 카테고리는 throw 없이 폴백 결과를 반환한다", () => {
    const result = diagnose({
      item: makeItem({ category: "unknown", displayName: "알 수 없는 물건" }),
      symptomIds: [],
    });
    expect(result.recommendation).toBe("professional");
    expect(result.isEstimate).toBe(true);
    expect(result.repairProbability).toBeGreaterThanOrEqual(0);
    expect(result.repairProbability).toBeLessThanOrEqual(100);
    expect(result.productName).toBe("알 수 없는 물건");
  });

  it("빈 증상(매칭 규칙 없음)에서도 폴백을 반환한다", () => {
    const result = diagnose({ item: makeItem(), symptomIds: [] });
    expect(result.isEstimate).toBe(true);
    expect(result.tools.length).toBeGreaterThan(0);
  });

  it("알 수 없는 증상 id 는 무시하고 폴백/유효 규칙만 합성한다", () => {
    const result = diagnose({
      item: makeItem(),
      symptomIds: ["this-does-not-exist"],
    });
    expect(result.isEstimate).toBe(true);
    expect(result.repairProbability).toBeGreaterThanOrEqual(0);
    expect(result.repairProbability).toBeLessThanOrEqual(100);
  });

  it("다른 카테고리의 증상 id 는 매칭되지 않는다", () => {
    // 의자 아이템에 스마트폰 증상 → 유효 매칭 없음 → 폴백
    const result = diagnose({
      item: makeItem({ category: "chair", displayName: "의자" }),
      symptomIds: ["smartphone-cracked-screen"],
    });
    expect(result.recommendation).toBe("professional");
  });
});
