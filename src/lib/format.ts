/**
 * 표시용 숫자 포맷 유틸 (순수 함수).
 *
 * 진단 "계산"은 하지 않는다 — 전달받은 값을 사람이 읽기 좋은 문자열로 바꾸기만 한다.
 * React·DOM·모델에 의존하지 않는다 (lib 레이어 규칙).
 */
import type { CostRange } from "../types";

/** 숫자에 천단위 콤마를 넣고 "원"을 붙인다. 예: 10000 → "10,000원". */
export function formatKRW(value: number): string {
  return `${Math.round(value).toLocaleString("ko-KR")}원`;
}

/**
 * 비용 범위를 "min~max원" 형식으로 포맷한다.
 * min과 max가 같으면 단일 금액으로 표기한다.
 */
export function formatCostRange(cost: CostRange): string {
  if (cost.min === cost.max) {
    return formatKRW(cost.min);
  }
  const min = Math.round(cost.min).toLocaleString("ko-KR");
  return `${min}~${formatKRW(cost.max)}`;
}

/** 0~100 값을 정수 % 문자열로 포맷한다. 예: 85 → "85%". */
export function formatPercent(value: number): string {
  return `${Math.round(value)}%`;
}
