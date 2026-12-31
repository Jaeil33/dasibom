# Step 0: project-setup

## 읽어야 할 파일

먼저 아래 파일들을 읽고 프로젝트의 기획·아키텍처·설계 의도를 파악하라:

- `/CLAUDE.md`
- `/docs/PRD.md`
- `/docs/ARCHITECTURE.md`
- `/docs/ADR.md`

이 step은 첫 step이므로 이전 산출물은 없다. 아직 애플리케이션 코드는 존재하지 않는다(루트에 `CLAUDE.md`, `docs/`, `scripts/`, `phases/`만 있음).

## 작업

프로젝트 루트에 Vite + React 18 + TypeScript(strict) + Tailwind CSS + Vitest 환경을 스캐폴드한다.

1. **Vite + React + TS 스캐폴드**: 루트에 Vite 프로젝트 구성. `package.json`, `vite.config.ts`, `tsconfig.json`(strict: true), `index.html`, `src/main.tsx`, `src/App.tsx`(임시 플레이스홀더 "다시봄" 제목만), `src/vite-env.d.ts`.
   - 기존 `docs/`, `scripts/`, `phases/`, `CLAUDE.md`, `plan.md`, `.git/`, `.gitignore`를 덮어쓰거나 삭제하지 마라.
2. **Tailwind CSS**: Tailwind 설정(`tailwind.config.js`, `postcss.config.js`), `src/index.css`에 Tailwind 지시어 포함. `docs/UI_GUIDE.md`의 색상 토큰(페이지 배경 #F6FAF7, 브랜드 그린 #16A34A 등)을 `tailwind.config.js`의 `theme.extend.colors`에 등록하라 (예: `brand`, `page`, 가능성 높음/보통/낮음 색).
3. **디렉토리 골격 생성**: `src/components/`, `src/components/ui/`, `src/types/`, `src/lib/`, `src/services/`, `src/data/`. 각 폴더가 비어 빌드에서 누락되지 않도록 필요한 경우 `.gitkeep`을 둔다.
4. **Vitest + Testing Library**: `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom` 설치. `vitest.config.ts`(또는 `vite.config.ts` 내 test 설정)에서 `environment: "jsdom"`, setup 파일(`src/setupTests.ts`)로 jest-dom matcher 등록. `App.test.tsx`로 "다시봄" 텍스트가 렌더되는지 확인하는 스모크 테스트 1개 작성.
5. **ESLint**: TypeScript + React용 ESLint 설정(`.eslintrc.cjs` 또는 flat config). 과한 규칙은 피하고 기본 권장 세트.
6. **package.json scripts** — 정확히 아래 네 커맨드가 동작해야 한다:
   - `dev`: `vite`
   - `build`: `tsc -b && vite build` (타입체크 + 빌드)
   - `lint`: `eslint .`
   - `test`: `vitest run`
7. `.gitignore`에 `node_modules`, `dist`가 포함되어 있는지 확인(없으면 추가).

의존성은 npm으로 실제 설치하여 `package-lock.json`이 생성되게 하라.

## Acceptance Criteria

```bash
npm install
npm run build   # 타입체크 + 빌드 에러 없음
npm run lint    # lint 에러 없음
npm test        # 스모크 테스트 통과
```

## 검증 절차

1. 위 AC 커맨드를 모두 실행하여 통과를 확인한다.
2. 아키텍처 체크리스트:
   - `docs/ARCHITECTURE.md`의 디렉토리 구조(`components/ui`, `types`, `lib`, `services`, `data`)가 생성되었는가?
   - `docs/ADR.md`의 결정(Vite+React, Tailwind)을 따랐는가? Next.js를 쓰지 않았는가?
   - CLAUDE.md의 스택(Vite, TS strict, Tailwind, Vitest)과 일치하는가?
3. 결과에 따라 `phases/0-mvp/index.json`의 step 0을 업데이트한다:
   - 성공 → `"status": "completed"`, `"summary"`에 생성한 설정 파일·디렉토리·스크립트를 한 줄 요약
   - 수정 3회 실패 → `"status": "error"`, `"error_message"`에 구체적 에러
   - 사용자 개입 필요 → `"status": "blocked"`, `"blocked_reason"` 기록 후 중단

## 금지사항

- Next.js를 설치하지 마라. 이유: ADR-001에서 Vite+React로 확정. 백엔드/SSR 불필요.
- 유료 API SDK나 외부 서비스 클라이언트를 설치하지 마라. 이유: CLAUDE.md CRITICAL(결제 없는 실행).
- `docs/`, `scripts/`, `phases/`, `CLAUDE.md`, `plan.md`를 수정·삭제하지 마라. 이유: 하네스 메타/설계 문서다.
- UI 기능(인식·규칙·결과)을 구현하지 마라. 이유: 이 step은 스캐폴드 전용. 이후 step에서 다룬다.
