/**
 * 데모 프리셋 (ADR-004).
 *
 * 카메라/업로드·모델 로딩 없이도 전체 플로우를 시연할 수 있도록,
 * 미리 준비한 샘플 이미지 + 고정 인식 라벨을 제공한다.
 * `recognizeDemo()` 는 실제 추론을 건너뛰고 프리셋 라벨을 매핑해
 * {@link RecognizedItem} 을 반환한다 (이후 규칙 엔진 경로는 실제와 동일).
 *
 * 이 파일은 순수 데이터·함수만 담는다 (DOM·React·모델 의존 없음).
 */

import type { DemoSample, RecognizedItem } from "../types";
import { toRecognizedItem } from "../lib/mapping";

/** 데모 샘플이 사용하는 고정 confidence (실제 추론을 대신하는 높은 값). */
export const DEMO_CONFIDENCE = 0.95;

/**
 * 데모 프리셋 목록.
 * `imageUrl` 은 `public/demo/` 에 둔 정적 자산 경로다.
 * Vite `base`(dev '/', 배포 '/dasibom/')에 맞추기 위해 `import.meta.env.BASE_URL`
 * 를 접두어로 붙인다. BASE_URL 은 항상 슬래시로 끝나므로 뒤에 바로 이어 쓴다.
 * `presetLabel` 은 ImageNet 라벨 형식으로, 실제 모델 출력과 같은 경로로 매핑된다.
 */
const BASE = import.meta.env.BASE_URL;

export const demoSamples: DemoSample[] = [
  {
    id: "phone",
    title: "화면이 깨진 스마트폰",
    imageUrl: `${BASE}demo/phone.svg`,
    presetLabel: "cellular telephone, cellular phone",
  },
  {
    id: "chair",
    title: "흔들리는 의자",
    imageUrl: `${BASE}demo/chair.svg`,
    presetLabel: "folding chair",
  },
  {
    id: "fan",
    title: "안 돌아가는 선풍기",
    imageUrl: `${BASE}demo/fan.svg`,
    presetLabel: "electric fan, blower",
  },
  {
    id: "lamp",
    title: "불이 안 들어오는 조명",
    imageUrl: `${BASE}demo/lamp.svg`,
    presetLabel: "table lamp",
  },
];

/**
 * 데모 샘플을 "인식"한다 — 실제 추론 대신 프리셋 라벨을 매핑한다.
 * @returns 고정 confidence 를 가진 {@link RecognizedItem}.
 */
export function recognizeDemo(sample: DemoSample): RecognizedItem {
  return toRecognizedItem([
    { label: sample.presetLabel, confidence: DEMO_CONFIDENCE },
  ]);
}
