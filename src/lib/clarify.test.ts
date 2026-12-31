import { describe, it, expect } from "vitest";
import { getClarifyingQuestions, CONFIDENCE_THRESHOLD } from "./clarify";
import type { RecognizedItem } from "../types";

function makeItem(overrides: Partial<RecognizedItem> = {}): RecognizedItem {
  return {
    category: "smartphone",
    labelRaw: "cellular telephone",
    displayName: "스마트폰",
    confidence: 0.9,
    ...overrides,
  };
}

describe("getClarifyingQuestions", () => {
  it("confidence 와 증상이 충분하면 빈 배열을 반환한다", () => {
    const questions = getClarifyingQuestions(makeItem({ confidence: 0.9 }), [
      "smartphone-cracked-screen",
    ]);
    expect(questions).toEqual([]);
  });

  it("confidence 가 임계값 미만이면 카테고리 확인 질문을 낸다", () => {
    const low = CONFIDENCE_THRESHOLD - 0.1;
    const questions = getClarifyingQuestions(makeItem({ confidence: low }), [
      "smartphone-cracked-screen",
    ]);
    expect(questions.length).toBeGreaterThan(0);
  });

  it("증상이 선택되지 않으면 증상 질문을 낸다", () => {
    const questions = getClarifyingQuestions(makeItem({ confidence: 0.95 }), []);
    expect(questions.length).toBeGreaterThan(0);
  });

  it("저confidence + 무증상이면 두 종류의 질문을 모두 낸다", () => {
    const questions = getClarifyingQuestions(
      makeItem({ confidence: CONFIDENCE_THRESHOLD - 0.2 }),
      [],
    );
    expect(questions.length).toBeGreaterThanOrEqual(2);
  });

  it("각 질문은 id·question·options(1개 이상)을 갖는다", () => {
    const questions = getClarifyingQuestions(makeItem({ confidence: 0.1 }), []);
    for (const q of questions) {
      expect(q.id).toBeTruthy();
      expect(q.question).toBeTruthy();
      expect(q.options.length).toBeGreaterThan(0);
      for (const opt of q.options) {
        expect(opt.id).toBeTruthy();
        expect(opt.label).toBeTruthy();
      }
    }
  });

  it("질문 id 는 유일하다", () => {
    const questions = getClarifyingQuestions(makeItem({ confidence: 0.1 }), []);
    const ids = questions.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("결정적이다 — 동일 입력에 동일 출력", () => {
    const item = makeItem({ confidence: 0.2 });
    expect(getClarifyingQuestions(item, [])).toEqual(getClarifyingQuestions(item, []));
  });

  it("unknown 카테고리에서도 throw 없이 질문을 낸다", () => {
    const questions = getClarifyingQuestions(
      makeItem({ category: "unknown", displayName: "알 수 없는 물건", confidence: 0.3 }),
      [],
    );
    expect(Array.isArray(questions)).toBe(true);
    expect(questions.length).toBeGreaterThan(0);
  });
});
