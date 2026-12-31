# Step 1: core-types

## 읽어야 할 파일

먼저 아래 파일들을 읽고 아키텍처와 설계 의도를 파악하라:

- `/CLAUDE.md`
- `/docs/PRD.md` — 진단 결과가 담아야 할 필드 목록
- `/docs/ARCHITECTURE.md` — 레이어/데이터 흐름
- `/tsconfig.json` — strict 설정 확인
- `/src/App.tsx` — 현재 플레이스홀더 상태 확인

이전 step(0)에서 Vite+React+TS 스캐폴드와 빈 `src/types/` 디렉토리가 만들어졌다. 그 구조를 확인하고 일관성을 유지하라.

## 작업

`src/types/` 에 도메인 타입을 정의한다. 이 타입들은 이후 모든 레이어(services, lib, components)가 공유하는 계약이다. **런타임 로직은 넣지 마라 — 타입/인터페이스/enum 유사 유니온만.**

`src/types/index.ts`(또는 주제별 파일 후 re-export)에 최소 아래를 정의하라. 필드명은 그대로 쓰되, 필요한 보조 타입은 자유롭게 추가해도 된다.

- **ItemCategory**: 수리 대상 물건 카테고리 유니온. 최소: `"smartphone" | "laptop" | "headphones" | "chair" | "lamp" | "fan" | "unknown"`. (규칙 엔진이 다룰 카테고리의 기준이 된다.)
- **RepairDifficulty**: `"easy" | "medium" | "hard"`.
- **RepairRecommendation**: `"diy" | "professional"`.
- **RecognizedItem**:
  - `category: ItemCategory`
  - `labelRaw: string` — 모델이 낸 원본 라벨(ImageNet) 또는 데모 라벨
  - `displayName: string` — 사용자에게 보일 한글 제품명
  - `confidence: number` — 0~1
- **Symptom**: 고장 증상. `id: string`, `label: string`(한글), 그리고 카테고리별 선택지로 쓸 수 있는 형태. 사용자가 자유 입력한 텍스트도 담을 수 있도록 `freeText?: string`를 받는 구조를 고려하라.
- **ClarifyingQuestion**: 사진만으로 애매할 때 던질 추가 질문. `id: string`, `question: string`, `options: { id: string; label: string }[]`.
- **DiagnosisInput**: 규칙 엔진 입력. `item: RecognizedItem`, `symptomIds: string[]`, `answers?: Record<string, string>`(추가질문 답).
- **DiagnosisResult**: 규칙 엔진 출력. PRD의 결과 항목을 모두 포함:
  - `productName: string`
  - `likelyCauses: string[]`
  - `repairProbability: number` — 0~100 (정수)
  - `estimatedCost: { min: number; max: number; currency: "KRW" }`
  - `difficulty: RepairDifficulty`
  - `tools: string[]`
  - `repairMethod: string[]` — 단계별 방법
  - `recommendation: RepairRecommendation`
  - `isEstimate: true` — 추정치 고지용 플래그 (항상 true)
- **RepairRule**: 규칙 테이블 1행의 형태(카테고리 + 증상 조합 → 결과 산출에 필요한 데이터). 구조는 step 2(rule-engine)가 쓰기 좋게 설계하되, 위 DiagnosisResult를 만들 수 있는 정보를 담아야 한다.
- **DemoSample**: 데모 프리셋 1개. `id: string`, `title: string`, `imageUrl: string`, `presetLabel: string`(매핑될 원본 라벨 또는 카테고리).

JSDoc 주석으로 각 타입의 의도를 간단히 남겨라.

## Acceptance Criteria

```bash
npm run build   # 타입 에러 없음 (tsc strict 통과)
npm run lint    # lint 에러 없음
npm test        # 기존 테스트 깨지지 않음
```

## 검증 절차

1. 위 AC 커맨드를 실행한다.
2. 아키텍처 체크리스트:
   - 타입이 `src/types/`에만 위치하는가? (ARCHITECTURE.md 레이어 분리)
   - 런타임 코드/로직이 섞이지 않았는가? (순수 타입 레이어)
   - DiagnosisResult가 PRD의 결과 항목(제품명·원인·가능성·비용·난이도·도구·방법·권장)을 모두 담는가?
3. `phases/0-mvp/index.json`의 step 1을 업데이트한다:
   - 성공 → `"completed"` + `"summary"`에 정의한 주요 타입명과 파일 경로를 한 줄 요약
   - 3회 실패 → `"error"` + `"error_message"`
   - 개입 필요 → `"blocked"` + `"blocked_reason"`

## 금지사항

- 런타임 로직(규칙 계산, 데이터 테이블 값)을 넣지 마라. 이유: 이 step은 계약(타입)만 정의. 데이터·로직은 step 2.
- React/DOM/모델 타입에 의존하지 마라. 이유: types는 최하위 레이어여야 한다.
- `any`를 쓰지 마라. 이유: tsconfig strict, 계약의 명확성.
- 기존 테스트를 깨뜨리지 마라.
