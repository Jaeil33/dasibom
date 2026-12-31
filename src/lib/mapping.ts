/**
 * ImageNet 라벨 → 수리 카테고리 매핑 (순수 함수).
 *
 * MobileNet(ImageNet 1000종)이 낸 라벨 문자열을 step 2 규칙 엔진이 다루는
 * {@link ItemCategory} 로 변환한다. 매칭 실패 시 `"unknown"` 으로 폴백한다.
 * React·DOM·모델에 의존하지 않는다 (services 레이어가 이 모듈에 위임한다).
 */

import type { ItemCategory, RecognizedItem } from "../types";

/**
 * 카테고리별 한글 표시명.
 * `RecognizedItem.displayName` 과 UI 제품명에 공통으로 사용한다.
 */
export const CATEGORY_DISPLAY_NAMES: Record<ItemCategory, string> = {
  smartphone: "스마트폰",
  laptop: "노트북",
  headphones: "헤드폰",
  chair: "의자",
  lamp: "조명(램프)",
  fan: "선풍기",
  unknown: "알 수 없는 물건",
};

/**
 * 카테고리별 매칭 키워드(소문자).
 * ImageNet 라벨을 쉼표로 분해한 각 조각에 대해 부분일치(substring)를 검사한다.
 * 키워드는 카테고리 간 겹치지 않도록 구체적으로 정의한다.
 */
const CATEGORY_KEYWORDS: { category: Exclude<ItemCategory, "unknown">; keywords: string[] }[] = [
  {
    category: "smartphone",
    keywords: ["cellular telephone", "cellular phone", "cell phone", "mobile phone", "smartphone", "cellphone", "iphone"],
  },
  {
    category: "laptop",
    keywords: ["laptop", "notebook", "desktop computer", "computer"],
  },
  {
    category: "headphones",
    keywords: ["headphone", "earphone", "earbud", "headset"],
  },
  {
    category: "chair",
    keywords: ["chair", "throne"],
  },
  {
    category: "lamp",
    keywords: ["table lamp", "lampshade", "lamp shade", "lamp"],
  },
  {
    category: "fan",
    keywords: ["electric fan", "blower", "fan"],
  },
];

/**
 * ImageNet 라벨 문자열을 수리 카테고리로 매핑한다.
 * 라벨을 소문자로 바꾸고 쉼표로 분해해, 각 조각을 키워드와 부분일치 검사한다.
 * @returns 매칭된 {@link ItemCategory}. 실패하면 `"unknown"`.
 */
export function mapLabelToCategory(rawLabel: string): ItemCategory {
  const parts = rawLabel
    .toLowerCase()
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);

  for (const { category, keywords } of CATEGORY_KEYWORDS) {
    for (const part of parts) {
      if (keywords.some((kw) => part.includes(kw))) {
        return category;
      }
    }
  }
  return "unknown";
}

/**
 * 모델/프리셋 예측 배열에서 top 예측을 골라 {@link RecognizedItem} 을 조립한다.
 * 비어 있으면 confidence 0 의 `"unknown"` 항목을 반환한다.
 */
export function toRecognizedItem(
  predictions: { label: string; confidence: number }[],
): RecognizedItem {
  const top = predictions[0];
  if (!top) {
    return {
      category: "unknown",
      labelRaw: "",
      displayName: CATEGORY_DISPLAY_NAMES.unknown,
      confidence: 0,
    };
  }

  const category = mapLabelToCategory(top.label);
  return {
    category,
    labelRaw: top.label,
    displayName: CATEGORY_DISPLAY_NAMES[category],
    confidence: top.confidence,
  };
}
