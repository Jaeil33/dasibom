# Step 7: diagnosis-flow

## 읽어야 할 파일

먼저 아래를 **전부** 읽고 이전 레이어의 계약을 정확히 파악하라 (이 step은 통합 단계다):

- `/CLAUDE.md` — CRITICAL 규칙 전부
- `/docs/PRD.md` — 전체 플로우·추가질문·데모·제외사항
- `/docs/ARCHITECTURE.md` — 플로우 상태머신(useReducer), 데이터 흐름
- `/docs/UI_GUIDE.md`
- `/src/types/index.ts` — 모든 도메인 타입
- `/src/lib/diagnose.ts`, `/src/lib/clarify.ts` — 진단·추가질문 함수 (step 2)
- `/src/data/repairRules.ts` — 카테고리별 증상 목록 (step 2)
- `/src/services/recognition.ts`, `/src/lib/mapping.ts` — `classifyImage`/`toRecognizedItem` (step 3)
- `/src/data/demoSamples.ts` — `recognizeDemo` (step 3)
- `/src/components/ui/`, `/src/components/capture/`, `/src/components/result/` — 공용/입력/결과 컴포넌트 (step 4~6)
- `/src/App.tsx` — 현재 플레이스홀더

각 함수/컴포넌트의 실제 시그니처를 코드에서 확인한 뒤 배선하라. 추측하지 말고 읽어라.

## 작업

전체 진단 플로우를 `src/App.tsx`에 오케스트레이션하고, 증상 입력/추가 질문 UI를 `src/components/symptom/`에 만든다.

1. **증상 입력 UI** — `src/components/symptom/`:
   - **SymptomInput** (`SymptomInput.tsx`): 인식된 `category`에 해당하는 증상 목록(`repairRules.ts`에서 조회)을 체크박스/칩으로 선택. 자유 입력 텍스트 필드(`freeText`)도 제공. props: `category`, `selectedIds`, `onChange`, 그리고 "진단하기" 트리거.
   - **ClarifyingQuestions** (`ClarifyingQuestions.tsx`): `getClarifyingQuestions`가 반환한 질문들을 보여주고 답을 수집. props: `questions: ClarifyingQuestion[]`, `answers`, `onAnswer`.

2. **플로우 상태머신** — `src/App.tsx`에서 `useReducer`로 관리. 단계:
   - `idle` → 사진/업로드/데모 선택 (CaptureInput)
   - `recognizing` → `Loading` 표시. 실제 이미지면 `classifyImage` → `toRecognizedItem`, 데모면 `recognizeDemo`로 `RecognizedItem` 생성.
   - `symptom` → `SymptomInput`. 그리고 `getClarifyingQuestions`로 추가 질문이 있으면 `ClarifyingQuestions`도 노출.
   - `diagnosing` → `Loading`. `diagnose(input)` 호출로 `DiagnosisResult` 산출.
   - `result` → `ResultView`로 표시. "다시 진단하기"로 `idle`로 복귀(상태 초기화).
   - 상태·중간 산출물(선택 이미지, RecognizedItem, 선택 증상, 답, 결과)을 reducer state로 들고 다닌다.

3. **데모 모드**: CaptureInput의 데모 선택을 그대로 사용(별도 토글 불필요하나, 원하면 명시적 "데모로 보기" 섹션 유지). 데모 경로는 `recognizeDemo`로 모델 로딩을 건너뛴다.

4. **에러/엣지 처리**:
   - 모델 로딩/추론 실패 시: 플로우를 죽이지 말고 안내 메시지 + "데모로 시도" 또는 "증상 직접 선택(unknown 카테고리)"으로 폴백한다.
   - 미인식(`unknown`)도 step 2 폴백 결과로 끝까지 흐른다.

5. **루트 레이아웃**: `max-w-md` 중앙, 페이지 배경(#F6FAF7), 상단에 "다시봄" 헤더 + 한 줄 소개. UI_GUIDE 준수.

6. **테스트** — `src/App.test.tsx` (데모 경로 중심, 모델 비호출):
   - 데모 샘플 선택 → (recognizing) → 증상 선택 → 진단하기 → ResultView에 수리 가능성(`%`)과 추정 고지가 보이는 **엔드투엔드 해피패스**를 Testing Library로 검증.
   - 실제 `classifyImage`(MobileNet)는 테스트에서 호출하지 마라(데모 경로로 검증). 필요하면 모킹.

## Acceptance Criteria

```bash
npm run build   # 타입 에러 없음
npm run lint    # lint 에러 없음
npm test        # App 엔드투엔드(데모) + 기존 전 테스트 통과
```

## 검증 절차

1. 위 AC 커맨드를 실행한다.
2. 통합 체크리스트:
   - 플로우 idle→recognizing→symptom→diagnosing→result가 데모 경로로 끝까지 도는가?
   - 사진만으로 애매할 때(저confidence/무증상) 추가 질문이 노출되는가? (PRD 기능 3)
   - 결과에 추정치 고지가 보이는가? (CLAUDE.md CRITICAL)
   - 유료 API/이미지 외부 업로드가 전혀 없는가? 전 과정이 브라우저 내에서 도는가? (CLAUDE.md CRITICAL)
   - 상태를 `useReducer`로 관리하고 전역 상태 라이브러리를 쓰지 않았는가? (ARCHITECTURE)
3. `phases/0-mvp/index.json`의 step 7을 업데이트한다:
   - 성공 → `"completed"` + `"summary"`에 완성된 플로우 단계와 주요 파일(App.tsx, symptom/*)을 한 줄 요약
   - 3회 실패 → `"error"` + `"error_message"`
   - 개입 필요 → `"blocked"` + `"blocked_reason"`

## 금지사항

- 이전 step의 함수/컴포넌트 시그니처를 추측해서 호출하지 마라. 반드시 해당 파일을 읽고 실제 계약에 맞춰라. 이유: 통합 단계의 대부분 버그는 계약 불일치에서 온다.
- 모델 추론 실패 시 플로우를 중단(크래시)시키지 마라. 이유: 데모/폴백으로 시연이 가능해야 한다.
- 테스트에서 실제 MobileNet을 로드하지 마라. 이유: 무겁고 CI 불안정 — 데모 경로로 검증.
- 새 전역 상태 라이브러리/라우터를 도입하지 마라. 이유: ARCHITECTURE상 단일 페이지 + useReducer.
- 기존 테스트를 깨뜨리지 마라.
