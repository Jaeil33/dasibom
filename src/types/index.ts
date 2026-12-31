/**
 * 다시봄(Dasibom) 도메인 타입 정의.
 *
 * 이 파일은 최하위 레이어로, services·lib·components 가 공유하는 "계약"이다.
 * 런타임 로직·데이터 테이블 값은 담지 않는다 (타입/인터페이스/유니온만).
 * React·DOM·모델 타입에 의존하지 않는다.
 */

/**
 * 수리 진단 대상 물건 카테고리.
 * 규칙 엔진이 다룰 수 있는 카테고리의 기준이 된다.
 * 인식 실패·미지원 물건은 `"unknown"` 으로 폴백한다.
 */
export type ItemCategory =
  | "smartphone"
  | "laptop"
  | "headphones"
  | "chair"
  | "lamp"
  | "fan"
  | "unknown";

/** 수리 난이도. */
export type RepairDifficulty = "easy" | "medium" | "hard";

/** 수리 권장 방식 — 직접 수리(diy) vs 전문가 수리(professional). */
export type RepairRecommendation = "diy" | "professional";

/** 비용 통화 단위 (MVP 범위: 원화만). */
export type Currency = "KRW";

/** 예상 비용 범위. 단위는 {@link Currency}. */
export interface CostRange {
  /** 최소 예상 비용 */
  min: number;
  /** 최대 예상 비용 */
  max: number;
  /** 통화 단위 */
  currency: Currency;
}

/**
 * 이미지 인식 결과를 수리 카테고리로 매핑한 물건.
 * services/recognition → lib/mapping 을 거쳐 생성된다.
 */
export interface RecognizedItem {
  /** 매핑된 수리 카테고리 */
  category: ItemCategory;
  /** 모델이 낸 원본 라벨(ImageNet) 또는 데모 프리셋 라벨 */
  labelRaw: string;
  /** 사용자에게 보일 한글 제품명 */
  displayName: string;
  /** 인식 신뢰도 0~1 */
  confidence: number;
}

/**
 * 고장 증상.
 * 카테고리별 선택지(checkbox/선택 목록)로 쓰이며,
 * 사용자가 자유 입력한 텍스트도 담을 수 있다.
 */
export interface Symptom {
  /** 증상 식별자 (규칙 매칭 키) */
  id: string;
  /** 사용자에게 보일 한글 라벨 */
  label: string;
  /**
   * 이 증상이 선택지로 노출될 카테고리 목록.
   * 생략 시 모든 카테고리에서 공통으로 쓰일 수 있다.
   */
  categories?: ItemCategory[];
  /** 사용자가 직접 입력한 자유 텍스트 (선택) */
  freeText?: string;
}

/**
 * 사진만으로 애매할 때 던지는 추가 질문.
 * lib/rules 가 입력 상태에 따라 필요한 질문을 산출한다.
 */
export interface ClarifyingQuestion {
  /** 질문 식별자 (답을 매핑하는 키) */
  id: string;
  /** 사용자에게 보일 질문 문구 (한글) */
  question: string;
  /** 선택 가능한 답변 옵션 */
  options: { id: string; label: string }[];
}

/**
 * 규칙 엔진 입력.
 * 인식된 물건 + 사용자가 고른 증상 + 추가 질문 답변.
 */
export interface DiagnosisInput {
  /** 인식·매핑된 물건 */
  item: RecognizedItem;
  /** 사용자가 선택한 증상 id 목록 */
  symptomIds: string[];
  /** 추가 질문 답변 (questionId → optionId) */
  answers?: Record<string, string>;
}

/**
 * 규칙 엔진 출력 — 사용자에게 보여줄 진단 결과.
 * PRD 의 결과 항목을 모두 포함한다.
 */
export interface DiagnosisResult {
  /** 인식된 제품명 (한글) */
  productName: string;
  /** 예상 고장 원인 */
  likelyCauses: string[];
  /** 수리 가능성 0~100 (정수) */
  repairProbability: number;
  /** 예상 수리 비용 범위 */
  estimatedCost: CostRange;
  /** 수리 난이도 */
  difficulty: RepairDifficulty;
  /** 필요한 도구 */
  tools: string[];
  /** 단계별 추천 수리 방법 */
  repairMethod: string[];
  /** 직접 수리 vs 전문가 수리 권장 */
  recommendation: RepairRecommendation;
  /**
   * 추정치 고지 플래그. 항상 true.
   * UI 는 이 값과 함께 "추정치입니다" 류 안내를 노출해야 한다.
   */
  isEstimate: true;
}

/**
 * 규칙 테이블 1행.
 * (카테고리 + 증상 조합) → {@link DiagnosisResult} 산출에 필요한 데이터.
 * step 2(rule-engine) 가 이 테이블을 매칭해 결과를 조립한다.
 */
export interface RepairRule {
  /** 이 규칙이 적용되는 물건 카테고리 */
  category: ItemCategory;
  /**
   * 매칭 대상 증상 id 집합.
   * 비어 있으면 해당 카테고리의 폴백(증상 무관) 규칙으로 쓰인다.
   */
  symptomIds: string[];
  /** 예상 고장 원인 */
  likelyCauses: string[];
  /** 수리 가능성 0~100 (정수) */
  repairProbability: number;
  /** 예상 수리 비용 범위 */
  estimatedCost: CostRange;
  /** 수리 난이도 */
  difficulty: RepairDifficulty;
  /** 필요한 도구 */
  tools: string[];
  /** 단계별 추천 수리 방법 */
  repairMethod: string[];
  /** 직접 수리 vs 전문가 수리 권장 */
  recommendation: RepairRecommendation;
}

/**
 * 데모 프리셋 1개.
 * 카메라/업로드 없이 고정 라벨로 전체 플로우를 재현한다 (ADR-004).
 */
export interface DemoSample {
  /** 프리셋 식별자 */
  id: string;
  /** 사용자에게 보일 제목 */
  title: string;
  /** 샘플 이미지 경로 (public/ 기준) */
  imageUrl: string;
  /** 규칙 엔진에 흘려보낼 매핑용 원본 라벨 또는 카테고리 */
  presetLabel: string;
}
