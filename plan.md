# 구현 계획 — 다시봄 (Dasibom) MVP

사진 기반 AI 수리 가능성 진단 웹 플랫폼. 유료 API 없이 브라우저 내에서 전부 동작하는 MVP.

## 확정된 기술 결정
- **프레임워크**: Vite + React 18 + TypeScript (strict). 백엔드 없음, 순수 SPA.
- **이미지 인식**: `@tensorflow-models/mobilenet` (TensorFlow.js) — 브라우저 내 추론, API 키·결제 없음.
- **진단 산출**: 사전 정의 규칙 엔진 (카테고리 + 증상 → 수리 가능성/비용/난이도/도구/방법).
- **데모 모드**: 샘플 이미지 프리셋으로 전체 플로우 시연 (모델/카메라 없이도).
- **스타일**: Tailwind CSS, 친환경 화이트+그린, 토스풍 모바일 우선. (근거: docs/ADR.md, docs/UI_GUIDE.md)

## 레이어 흐름
```
capture(사진/업로드/데모) → services/recognition(MobileNet) → lib/mapping(라벨→카테고리)
 → symptom(증상·추가질문) → lib/rules(규칙엔진) → result(원형그래프+상세, 추정치 고지)
```

## Phase: 0-mvp — Step 구성

각 step은 독립된 Claude 세션에서 실행된다(자기완결적). 하나의 step = 하나의 레이어/모듈.

| Step | name | 다루는 레이어 | 핵심 산출물 |
|------|------|--------------|------------|
| 0 | `project-setup` | 빌드/툴링 | Vite+React+TS+Tailwind+Vitest 스캐폴드, lint/build/test 동작 |
| 1 | `core-types` | `src/types/` | 도메인 타입 (RecognizedItem, Symptom, DiagnosisResult, RepairRule 등) |
| 2 | `rule-engine` | `src/lib/` + `src/data/` | 규칙 테이블 + 진단 순수 함수 + 추가질문 산출 (TDD) |
| 3 | `recognition-service` | `src/services/` + `src/lib/mapping` | MobileNet 래퍼 + ImageNet 라벨→카테고리 매핑 + 데모 프리셋 |
| 4 | `ui-foundation` | `src/components/ui/` | 디자인 토큰, Button/Card/ProgressCircle/Loading 등 공용 컴포넌트 |
| 5 | `capture-input` | `src/components/capture/` | 카메라 촬영/파일 업로드/데모 선택 입력 + 미리보기 |
| 6 | `result-view` | `src/components/result/` | 진단 결과 표시 (원형 그래프 강조, 상세, 고지) |
| 7 | `diagnosis-flow` | `src/App.tsx` + `symptom/` | 플로우 상태머신, 증상/추가질문 UI, 전체 배선, 데모 토글 |

## 설계 원칙 반영
- **Scope 최소화**: step당 한 디렉토리/레이어만 수정. 통합은 마지막 step 7에 집중.
- **의존 방향**: `components → lib/services → types`. `lib`는 순수 함수로 유지.
- **TDD**: 규칙 엔진(step 2)·매핑(step 3)은 테스트 선행. UI는 핵심 상태/렌더 조건만 테스트.
- **AC = 실행 커맨드**: 각 step은 `npm run build && npm run lint && npm test`로 검증.
- **핵심 불변 규칙**: 유료 API 금지, 이미지 기기 외부 반출 금지, 추정치 고지 필수 (CLAUDE.md CRITICAL).

## 실행 방법
```bash
python3 scripts/execute.py 0-mvp         # 순차 실행
python3 scripts/execute.py 0-mvp --push  # 실행 후 push
```
실패(error)/차단(blocked) 시: `phases/0-mvp/index.json`에서 해당 step status를 `pending`으로 되돌리고 원인 필드를 지운 뒤 재실행.
