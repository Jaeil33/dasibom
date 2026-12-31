# Step 4: ui-foundation

## 읽어야 할 파일

먼저 아래를 읽고 디자인 의도를 파악하라:

- `/CLAUDE.md`
- `/docs/UI_GUIDE.md` — 색상·컴포넌트·타이포·애니메이션·안티패턴 (이 step의 핵심 기준)
- `/docs/ARCHITECTURE.md` — `src/components/ui/` 위치
- `/tailwind.config.js` — step 0에서 등록한 색상 토큰
- `/src/index.css` — Tailwind 지시어
- `/src/types/index.ts` — `RepairDifficulty` 등 (일부 컴포넌트가 참조)

## 작업

`src/components/ui/` 에 재사용 공용 컴포넌트를 만든다. **UI_GUIDE.md를 엄격히 따르라.** 비즈니스 로직은 넣지 않는다(프레젠테이션 전용).

만들 컴포넌트(각 1파일, props는 시그니처만 제시 — 구현은 재량):

1. **Button** (`Button.tsx`): `variant?: "primary" | "secondary" | "text"`, `fullWidth?: boolean`, 표준 button props. UI_GUIDE의 버튼 스타일(그린 primary, rounded-xl, 최소 높이 48px, hover 대신 active).
2. **Card** (`Card.tsx`): `rounded-2xl bg-white border border-neutral-200 p-5 shadow-sm` 기반 컨테이너. `children`.
3. **ProgressCircle** (`ProgressCircle.tsx`): 수리 가능성 시각화의 주인공.
   - props: `value: number`(0~100), `size?: number`, `label?: string`.
   - SVG 두 겹 `<circle>`(트랙 + 진행), `stroke-linecap: round`, `stroke-dashoffset` 트랜지션(약 0.8s ease-out).
   - value 구간에 따라 색 변경: 높음(≥70) 초록 #22C55E, 보통(40~69) 앰버 #F59E0B, 낮음(<40) 빨강 #EF4444. 임계값은 상수로.
   - 중앙에 `value%`(text-4xl font-bold)와 `label`.
4. **Loading** (`Loading.tsx`): AI 분석 중 로딩 애니메이션. 회전 스피너 또는 프로그레스 + 안내 문구 prop(`message?: string`). UI_GUIDE 허용 애니메이션만 사용.
5. **Badge** (`Badge.tsx`): 난이도 등 상태 표시용 소형 라벨. `tone?: "neutral" | "green" | "amber" | "red"`.
6. **SectionTitle** (`SectionTitle.tsx`): 카드/섹션 제목 타이포 표준화.

`src/components/ui/index.ts`에서 모두 re-export하라.

**테스트** — 가벼운 렌더 테스트(`ProgressCircle.test.tsx`, `Button.test.tsx` 최소):
- `ProgressCircle`가 전달된 value를 `NN%`로 렌더하고, value 구간에 맞는 색(또는 구간 판정 함수)을 적용하는지.
- `Button`이 children을 렌더하고 `onClick`이 호출되는지, `variant`에 따라 클래스가 달라지는지.

## Acceptance Criteria

```bash
npm run build   # 타입 에러 없음
npm run lint    # lint 에러 없음
npm test        # ui 렌더 테스트 통과, 기존 테스트 유지
```

## 검증 절차

1. 위 AC 커맨드를 실행한다.
2. UI_GUIDE 체크리스트 (중요):
   - 금지 안티패턴을 쓰지 않았는가? (backdrop-blur 글래스, gradient-text, "Powered by AI" 배지, 글로우 애니메이션, 보라/인디고, 배경 orb)
   - 색상이 UI_GUIDE 토큰(화이트+그린)을 따르는가? 보라색을 쓰지 않았는가?
   - ProgressCircle 색 구간/트랜지션이 가이드와 일치하는가?
   - 허용된 애니메이션만 사용했는가?
3. `phases/0-mvp/index.json`의 step 4를 업데이트한다:
   - 성공 → `"completed"` + `"summary"`에 만든 컴포넌트 목록과 경로를 한 줄 요약
   - 3회 실패 → `"error"` + `"error_message"`
   - 개입 필요 → `"blocked"` + `"blocked_reason"`

## 금지사항

- UI_GUIDE "AI 슬롭 안티패턴" 표의 항목을 사용하지 마라. 이유: 템플릿·AI슬롭 인상을 준다.
- 보라/인디고 계열 색을 쓰지 마라. 이유: 제품 아이덴티티는 그린.
- 외부 UI 라이브러리(MUI 등)를 설치하지 마라. 이유: MVP 경량 유지, Tailwind로 충분.
- 비즈니스 로직(진단·인식)을 컴포넌트에 넣지 마라. 이유: ui는 프레젠테이션 전용.
- 기존 테스트를 깨뜨리지 마라.
