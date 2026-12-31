/**
 * 추가 질문 산출 (순수 함수).
 *
 * 사진만으로 애매한 경우(저confidence) 또는 증상 미선택 시,
 * 규칙 기반으로 되돌려줄 추가 질문 목록을 결정적으로 산출한다.
 * 충분한 정보가 있으면 빈 배열을 반환한다.
 * React·DOM·모델에 의존하지 않는다.
 */

import type { ClarifyingQuestion, RecognizedItem } from "../types";
import { getSymptomsForCategory } from "../data/repairRules";

/**
 * 이 값 미만의 인식 신뢰도이면 물건 종류를 재확인하는 질문을 낸다.
 */
export const CONFIDENCE_THRESHOLD = 0.6;

/** 카테고리를 특정할 수 없을 때 증상 질문에 쓰는 일반 옵션. */
const GENERIC_SYMPTOM_OPTIONS = [
  { id: "generic-no-power", label: "전원·작동이 안 됨" },
  { id: "generic-physical-damage", label: "깨짐·파손 등 물리적 손상" },
  { id: "generic-partial-fault", label: "일부 기능만 안 됨" },
  { id: "generic-unsure", label: "잘 모르겠음" },
];

/**
 * 추가 질문 목록을 산출한다.
 * @param item 인식·매핑된 물건 (confidence 사용)
 * @param symptomIds 사용자가 이미 선택한 증상 id 목록
 * @returns 필요한 질문 배열. 정보가 충분하면 빈 배열.
 */
export function getClarifyingQuestions(
  item: RecognizedItem,
  symptomIds: string[],
): ClarifyingQuestion[] {
  const questions: ClarifyingQuestion[] = [];

  // 1) 인식 신뢰도가 낮으면 물건 종류를 재확인한다.
  if (item.confidence < CONFIDENCE_THRESHOLD) {
    questions.push({
      id: "confirm-category",
      question: `이 물건이 "${item.displayName}"가 맞나요?`,
      options: [
        { id: "yes", label: "네, 맞아요" },
        { id: "no", label: "아니요, 다른 물건이에요" },
      ],
    });
  }

  // 2) 증상이 선택되지 않았으면 대표 증상을 묻는다.
  if (symptomIds.length === 0) {
    const categorySymptoms = getSymptomsForCategory(item.category);
    const options =
      categorySymptoms.length > 0
        ? categorySymptoms.map((s) => ({ id: s.id, label: s.label }))
        : GENERIC_SYMPTOM_OPTIONS;
    questions.push({
      id: "main-symptom",
      question: "어떤 증상이 가장 두드러지나요?",
      options,
    });
  }

  return questions;
}
