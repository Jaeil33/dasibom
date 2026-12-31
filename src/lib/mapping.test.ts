import { describe, it, expect } from "vitest";
import {
  mapLabelToCategory,
  toRecognizedItem,
  CATEGORY_DISPLAY_NAMES,
} from "./mapping";
import { demoSamples, recognizeDemo, DEMO_CONFIDENCE } from "../data/demoSamples";
import type { ItemCategory } from "../types";

describe("mapLabelToCategory", () => {
  const cases: [string, ItemCategory][] = [
    ["cellular telephone, cellular phone", "smartphone"],
    ["laptop, laptop computer", "laptop"],
    ["notebook, notebook computer", "laptop"],
    ["desktop computer", "laptop"],
    ["folding chair", "chair"],
    ["rocking chair, rocker", "chair"],
    ["table lamp", "lamp"],
    ["lampshade, lamp shade", "lamp"],
    ["electric fan, blower", "fan"],
    ["headphone, earphone", "headphones"],
  ];

  for (const [label, expected] of cases) {
    it(`"${label}" → ${expected}`, () => {
      expect(mapLabelToCategory(label)).toBe(expected);
    });
  }

  it("대소문자·공백이 섞여도 매핑된다", () => {
    expect(mapLabelToCategory("  Folding Chair  ")).toBe("chair");
  });

  it("미지의 라벨은 unknown 으로 폴백한다", () => {
    expect(mapLabelToCategory("banana")).toBe("unknown");
    expect(mapLabelToCategory("Granny Smith")).toBe("unknown");
    expect(mapLabelToCategory("")).toBe("unknown");
  });

  it("매핑 타깃 카테고리는 규칙 엔진 카테고리와 동일 집합이다", () => {
    const keys = Object.keys(CATEGORY_DISPLAY_NAMES).sort();
    expect(keys).toEqual(
      ["smartphone", "laptop", "headphones", "chair", "lamp", "fan", "unknown"].sort(),
    );
  });
});

describe("toRecognizedItem", () => {
  it("top 예측에서 category·displayName·confidence 를 채운다", () => {
    const item = toRecognizedItem([
      { label: "cellular telephone, cellular phone", confidence: 0.88 },
      { label: "iPod", confidence: 0.05 },
    ]);
    expect(item.category).toBe("smartphone");
    expect(item.displayName).toBe(CATEGORY_DISPLAY_NAMES.smartphone);
    expect(item.labelRaw).toBe("cellular telephone, cellular phone");
    expect(item.confidence).toBe(0.88);
  });

  it("미지 라벨은 unknown + 해당 표시명이 된다", () => {
    const item = toRecognizedItem([{ label: "banana", confidence: 0.9 }]);
    expect(item.category).toBe("unknown");
    expect(item.displayName).toBe(CATEGORY_DISPLAY_NAMES.unknown);
  });

  it("빈 예측 배열은 confidence 0 의 unknown 을 반환한다", () => {
    const item = toRecognizedItem([]);
    expect(item.category).toBe("unknown");
    expect(item.confidence).toBe(0);
    expect(item.labelRaw).toBe("");
  });
});

describe("recognizeDemo", () => {
  it("모든 데모 샘플에 대해 유효한 RecognizedItem 을 반환한다", () => {
    expect(demoSamples.length).toBeGreaterThanOrEqual(3);
    for (const sample of demoSamples) {
      const item = recognizeDemo(sample);
      expect(item.category).not.toBe("unknown");
      expect(item.labelRaw).toBe(sample.presetLabel);
      expect(item.displayName).toBe(CATEGORY_DISPLAY_NAMES[item.category]);
      expect(item.confidence).toBe(DEMO_CONFIDENCE);
    }
  });

  it("각 데모 샘플은 유효한 imageUrl 과 presetLabel 을 갖는다", () => {
    for (const sample of demoSamples) {
      expect(sample.imageUrl).toMatch(/^\/demo\//);
      expect(sample.presetLabel).toBeTruthy();
    }
  });

  it("결정적이다 — 동일 샘플에 동일 출력", () => {
    const sample = demoSamples[0];
    expect(recognizeDemo(sample)).toEqual(recognizeDemo(sample));
  });
});
