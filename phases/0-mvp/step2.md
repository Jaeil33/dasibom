# Step 2: rule-engine

## 읽어야 할 파일

먼저 아래를 읽고 설계 의도를 파악하라:

- `/CLAUDE.md` — CRITICAL: lib는 순수 함수, 추정치 고지, TDD 선행
- `/docs/ADR.md` — ADR-003 규칙 기반 진단 엔진
- `/docs/ARCHITECTURE.md` — 데이터 흐름, 레이어 의존 방향
- `/src/types/index.ts` (및 step 1에서 만든 타입 파일 전부) — `DiagnosisInput`, `DiagnosisResult`, `RepairRule`, `Symptom`, `ClarifyingQuestion`, `ItemCategory` 등

step 1에서 정의한 타입을 import하여 사용하라. 타입이 부족하면 타입 파일을 조금 보강할 수 있으나, 가능한 기존 계약을 따르라.

## 작업

**이 step은 TDD로 진행하라 — 테스트를 먼저 작성하고 통과하는 구현을 작성한다.**

진단 로직은 React/DOM/모델에 의존하지 않는 **순수 함수**여야 한다.

1. **규칙 데이터** — `src/data/repairRules.ts`:
   - step 1의 `ItemCategory`별로 대표 증상 목록과 규칙 행을 정의한다. 최소 다음 카테고리를 커버: `smartphone`, `laptop`, `headphones`, `chair`, `lamp`, `fan`. `unknown`은 폴백.
   - 각 카테고리마다 흔한 증상 2~4개(예: 스마트폰 — "화면 깨짐", "배터리 소모 빠름", "충전 안 됨", "전원 안 켜짐")와, 증상별 산출에 필요한 값(수리 가능성 기여도, 비용 범위(KRW), 난이도, 필요한 도구, 방법 단계, DIY/전문가 권장)을 담는다.
   - 값은 **시연용 추정치**다. 현실적으로 그럴듯한 범위로 정하라(근거 주석 권장).
   - 카테고리별 선택 가능한 증상 목록을 조회할 수 있는 형태로도 노출하라(UI가 증상 선택지를 그릴 때 사용).

2. **진단 함수** — `src/lib/diagnose.ts`:
   - `export function diagnose(input: DiagnosisInput): DiagnosisResult`
   - 로직 개요(구현은 재량, 단 규칙은 지켜라):
     - 입력 `item.category` + 선택된 `symptomIds`로 규칙 행을 조회·합성한다.
     - `repairProbability`는 0~100 정수로 clamp한다. 선택 증상들의 기여도를 합성하되 **반드시 0~100 범위를 벗어나지 않게** 하라.
     - `estimatedCost`는 선택 증상들의 비용 범위를 합성(min 합/대표값, max 합 등 일관된 규칙)하며 `min <= max`를 보장한다.
     - `difficulty`는 가장 높은 난이도 또는 규칙상 대표값으로 정한다.
     - `tools`, `repairMethod`는 선택 증상들의 것을 중복 제거하여 합친다.
     - `recommendation`: 난이도가 `hard`이거나 `repairProbability`가 낮은(예: 40 미만) 경우 `professional`, 그 외 `diy`. 임계값은 상수로 분리하라.
     - `isEstimate`는 항상 `true`.
     - `item.category === "unknown"` 또는 매칭 규칙이 없으면 **합리적 폴백 결과**(낮은 확신, professional 권장, 추가 점검 안내)를 반환하고 throw하지 마라.
     - **결정적(deterministic)**이어야 한다. `Math.random`, `Date.now` 등 비결정 요소를 쓰지 마라.

3. **추가 질문 산출** — `src/lib/clarify.ts`:
   - `export function getClarifyingQuestions(item: RecognizedItem, symptomIds: string[]): ClarifyingQuestion[]`
   - 사진만으로 애매한 경우(예: `item.confidence`가 낮거나 증상이 선택되지 않은 경우) 되돌려줄 추가 질문 목록을 규칙 기반으로 산출한다. 충분한 정보가 있으면 빈 배열을 반환한다.
   - confidence 임계값은 상수로 분리하라.

4. **테스트** — `src/lib/diagnose.test.ts`, `src/lib/clarify.test.ts`:
   - `diagnose`가 주요 카테고리+증상 조합에서 모든 `DiagnosisResult` 필드를 채우는지.
   - `repairProbability`가 항상 0~100, `estimatedCost.min <= max`, `isEstimate === true`임을 **경계값 포함**해 검증.
   - 동일 입력에 동일 출력(결정성) 검증.
   - `unknown`/빈 증상에서 폴백이 throw 없이 반환되는지.
   - `getClarifyingQuestions`가 저confidence/무증상에서 질문을 내고, 충분할 때 빈 배열을 내는지.

## Acceptance Criteria

```bash
npm run build   # 타입 에러 없음
npm run lint    # lint 에러 없음
npm test        # diagnose/clarify 테스트 전부 통과
```

## 검증 절차

1. 위 AC 커맨드를 실행한다.
2. 아키텍처 체크리스트:
   - `diagnose`/`clarify`가 `src/lib/`의 순수 함수인가? React/DOM/모델 import가 없는가? (CLAUDE.md CRITICAL)
   - 비결정 요소(random/시간)를 쓰지 않았는가?
   - `repairProbability` 0~100, `min<=max`, `isEstimate=true` 불변식이 테스트로 보장되는가?
3. `phases/0-mvp/index.json`의 step 2를 업데이트한다:
   - 성공 → `"completed"` + `"summary"`에 `diagnose`/`clarify`/규칙데이터 경로와 커버한 카테고리를 한 줄 요약
   - 3회 실패 → `"error"` + `"error_message"`
   - 개입 필요 → `"blocked"` + `"blocked_reason"`

## 금지사항

- `diagnose`에서 예외를 던져 플로우를 중단시키지 마라. 이유: 미지 입력도 폴백 결과로 흘러야 UX가 끊기지 않는다.
- 비결정 요소(`Math.random`, `Date.now`)를 산출에 쓰지 마라. 이유: 테스트 불가·시연 재현 불가.
- UI/모델 코드를 작성하지 마라. 이유: 이 step은 lib/data 레이어 전용. 인식은 step 3, UI는 step 4~7.
- 기존 테스트를 깨뜨리지 마라.
