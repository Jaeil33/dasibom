/**
 * 브라우저 내 이미지 인식 서비스 (MobileNet 래퍼).
 *
 * CRITICAL(CLAUDE.md): 모든 추론은 브라우저 안에서 끝난다. 유료 Vision API·
 * 외부 추론 서비스를 호출하지 않으며, 이미지를 서버/외부로 업로드하지 않는다.
 * 유일하게 허용되는 네트워크는 최초 1회 모델 가중치 다운로드다(결제 아님).
 *
 * 모델은 모듈 싱글턴으로 1회만 로드하고 이후 재사용한다 (ADR-002).
 */

import * as mobilenet from "@tensorflow-models/mobilenet";
// TensorFlow.js 백엔드 등록 (브라우저 내 추론). import 만으로 사이드이펙트.
import "@tensorflow/tfjs";

import type { ItemCategory } from "../types";
import { mapLabelToCategory as mapLabel } from "../lib/mapping";

/** 반환할 기본 top-k 예측 개수. */
const DEFAULT_TOP_K = 3;

/** MobileNet 모델 로드 Promise (모듈 싱글턴). 두 번째 호출부터 재사용한다. */
let modelPromise: Promise<mobilenet.MobileNet> | null = null;

/** 모델을 1회 로드하고 캐시한다. */
function loadModel(): Promise<mobilenet.MobileNet> {
  if (!modelPromise) {
    modelPromise = mobilenet.load();
  }
  return modelPromise;
}

/**
 * 이미지를 브라우저 내에서 분류한다.
 * @param img 분류할 이미지 요소 (사용자 기기를 벗어나지 않는다).
 * @param topK 반환할 상위 예측 개수 (기본 {@link DEFAULT_TOP_K}).
 * @returns `{ label, confidence }` 상위 예측 배열 (confidence 내림차순).
 */
export async function classifyImage(
  img: HTMLImageElement | HTMLCanvasElement,
  topK: number = DEFAULT_TOP_K,
): Promise<{ label: string; confidence: number }[]> {
  const model = await loadModel();
  const predictions = await model.classify(img, topK);
  return predictions.map((p) => ({
    label: p.className,
    confidence: p.probability,
  }));
}

/**
 * ImageNet 라벨을 수리 카테고리로 매핑한다.
 * 순수 매핑 로직은 `lib/mapping` 에 위임한다.
 */
export function mapLabelToCategory(label: string): ItemCategory {
  return mapLabel(label);
}
