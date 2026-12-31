# Step 6: result-view

## 읽어야 할 파일

먼저 아래를 읽고 설계 의도를 파악하라:

- `/CLAUDE.md` — CRITICAL: 추정치 고지 필수
- `/docs/PRD.md` — 진단 결과 항목 전부
- `/docs/UI_GUIDE.md` — 원형 그래프 강조, 고지 표기, 색/타이포
- `/docs/ARCHITECTURE.md` — `src/components/result/`
- `/src/types/index.ts` — `DiagnosisResult`, `RepairDifficulty`, `RepairRecommendation`
- `/src/components/ui/index.ts` — ProgressCircle, Card, Badge, SectionTitle 등 (step 4)

## 작업

`src/components/result/` 에 진단 결과 표시 컴포넌트를 만든다. 계산은 하지 않는다 — 전달받은 `DiagnosisResult`를 보여주기만 한다.

**ResultView** (`ResultView.tsx`):
- props: `result: DiagnosisResult`, `item: RecognizedItem`, `onRestart?: () => void`.
- 레이아웃(모바일 우선, UI_GUIDE 준수):
  1. **수리 가능성 강조** — 최상단에 `ProgressCircle`(step 4)로 `result.repairProbability`를 크게. 바로 아래 **"수리 가능성·비용은 추정치입니다"** 고지(text-xs text-neutral-500). (CLAUDE.md CRITICAL)
  2. **제품명**: `result.productName` (인식된 제품) + `item.displayName`/confidence 참고 표기.
  3. **예상 고장 원인**: `result.likelyCauses` 리스트.
  4. **예상 수리 비용**: `result.estimatedCost`를 `min~max원` 형식으로(천단위 콤마). "추정" 명시.
  5. **수리 난이도**: `result.difficulty`를 한글(쉬움/보통/어려움) `Badge`로.
  6. **필요한 도구**: `result.tools` 칩/리스트.
  7. **추천 수리 방법**: `result.repairMethod` 단계 리스트(번호).
  8. **권장**: `result.recommendation`이 `diy`면 "직접 수리 추천", `professional`이면 "전문가 수리 권장"을 눈에 띄게 안내.
  9. 하단에 "다시 진단하기" 버튼(`onRestart`).
- 숫자 포맷(원화 콤마, % 등)은 작은 헬퍼로 분리해도 된다(`src/lib/format.ts`). 단, 진단 "계산"은 하지 마라.

**테스트** — `ResultView.test.tsx`:
- 주어진 `DiagnosisResult`의 제품명·원인·비용·난이도·도구·방법·권장이 모두 화면에 렌더되는지.
- `repairProbability`가 `NN%`로 보이는지.
- **"추정" 고지 문구가 반드시 렌더되는지** (CRITICAL 검증).
- `recommendation`에 따라 DIY/전문가 문구가 분기되는지.
- "다시 진단하기" 클릭 시 `onRestart` 호출되는지.

## Acceptance Criteria

```bash
npm run build   # 타입 에러 없음
npm run lint    # lint 에러 없음
npm test        # result 테스트 통과, 기존 테스트 유지
```

## 검증 절차

1. 위 AC 커맨드를 실행한다.
2. 체크리스트:
   - PRD의 결과 항목(제품명·원인·가능성·비용·난이도·도구·방법·권장)이 모두 표시되는가?
   - **추정치 고지 문구가 결과 화면에 노출되는가?** (CLAUDE.md CRITICAL, 테스트로 보장)
   - ProgressCircle로 수리 가능성을 시각적으로 강조했는가? (UI_GUIDE 원칙 2)
   - 색/타이포가 UI_GUIDE를 따르는가?
3. `phases/0-mvp/index.json`의 step 6을 업데이트한다:
   - 성공 → `"completed"` + `"summary"`에 ResultView props 계약과 경로를 한 줄 요약
   - 3회 실패 → `"error"` + `"error_message"`
   - 개입 필요 → `"blocked"` + `"blocked_reason"`

## 금지사항

- 이 컴포넌트에서 진단을 계산하지 마라(`diagnose` 호출 금지). 이유: 결과 표시 전용. 계산은 step 2 lib, 호출은 step 7 플로우.
- 추정치 고지 문구를 생략하지 마라. 이유: CLAUDE.md CRITICAL. 확정 견적 오인 방지.
- 기존 테스트를 깨뜨리지 마라.
