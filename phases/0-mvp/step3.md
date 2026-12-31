# Step 3: recognition-service

## 읽어야 할 파일

먼저 아래를 읽고 설계 의도를 파악하라:

- `/CLAUDE.md` — CRITICAL: 유료 API 금지, 이미지 기기 외부 반출 금지, services는 모델 래퍼
- `/docs/ADR.md` — ADR-002(브라우저 내 MobileNet), ADR-004(데모 프리셋)
- `/docs/ARCHITECTURE.md` — services 레이어, 모델 싱글턴, 데이터 흐름
- `/src/types/index.ts` — `RecognizedItem`, `ItemCategory`, `DemoSample`
- `/src/data/repairRules.ts` — 규칙 엔진이 다루는 카테고리(매핑 타깃)
- `/package.json` — 현재 의존성

step 1(타입)·step 2(규칙/카테고리)를 읽고 매핑 타깃 카테고리를 일치시켜라.

## 작업

브라우저 내 이미지 인식 서비스와 ImageNet 라벨 → `ItemCategory` 매핑, 데모 프리셋을 만든다.

1. **의존성 설치**: `@tensorflow/tfjs`, `@tensorflow-models/mobilenet` (무료 오픈소스, API 키 불필요).

2. **모델 래퍼** — `src/services/recognition.ts`:
   - `export async function classifyImage(img: HTMLImageElement | HTMLCanvasElement): Promise<{ label: string; confidence: number }[]>`
     - MobileNet을 **모듈 싱글턴**으로 1회 로드(두 번째 호출부터 재사용)하고 top-k 예측을 반환한다.
     - 모델 가중치 다운로드(최초 1회)는 허용된다. 그 외 어떤 네트워크 호출·업로드도 하지 마라.
   - `export function mapLabelToCategory(label: string): ItemCategory` — 아래 매핑 모듈에 위임해도 된다.

3. **라벨 매핑** — `src/lib/mapping.ts`:
   - `export function mapLabelToCategory(rawLabel: string): ItemCategory`
     - ImageNet 라벨 문자열(예: `"cellular telephone, cellular phone"`, `"laptop, laptop computer"`, `"desktop computer"`, `"folding chair"`, `"table lamp"`, `"electric fan, blower"`, `"headphone, earphone"`)을 step 2가 다루는 카테고리로 매핑한다. 키워드 부분일치(소문자, 쉼표 분해)로 견고하게 구현하라.
     - 매칭 실패 → `"unknown"`.
   - `export function toRecognizedItem(predictions: { label: string; confidence: number }[]): RecognizedItem`
     - top 예측에서 카테고리·displayName(한글)·confidence를 조합해 `RecognizedItem`을 만든다. 카테고리별 한글 표시명 테이블을 둔다(예: smartphone→"스마트폰").

4. **데모 프리셋** — `src/data/demoSamples.ts`:
   - `export const demoSamples: DemoSample[]` — 최소 3개. 각 항목은 `imageUrl`(`public/`에 둔 정적 이미지 경로, 예 `/demo/phone.jpg`)과 `presetLabel`을 가진다.
   - `export function recognizeDemo(sample: DemoSample): RecognizedItem` — 실제 추론을 건너뛰고 `presetLabel`을 매핑해 `RecognizedItem`을 반환(confidence는 높은 고정값, 예 0.95).
   - `public/demo/`에 가벼운 플레이스홀더 이미지(작은 jpg/png 또는 svg)를 넣어 경로가 유효하게 하라. 실제 사진이 없으면 단색+라벨 텍스트 svg로 대체해도 된다.

5. **테스트** — `src/lib/mapping.test.ts`:
   - 대표 ImageNet 라벨들이 올바른 카테고리로 매핑되는지, 미지 라벨이 `"unknown"`이 되는지.
   - `toRecognizedItem`이 displayName/confidence/category를 채우는지.
   - `recognizeDemo`가 각 샘플에 대해 유효한 `RecognizedItem`을 반환하는지.
   - 주의: MobileNet 실제 추론은 node 테스트에서 돌리지 마라(무겁고 DOM 필요). `classifyImage` 자체는 테스트하지 말고, 순수 함수인 매핑/데모만 테스트하라.

## Acceptance Criteria

```bash
npm install
npm run build   # 타입 에러 없음
npm run lint    # lint 에러 없음
npm test        # 매핑/데모 테스트 통과, 기존 테스트 유지
```

## 검증 절차

1. 위 AC 커맨드를 실행한다.
2. 아키텍처 체크리스트:
   - 모델 래퍼가 `src/services/`, 순수 매핑이 `src/lib/`에 분리되었는가?
   - 모델 가중치 로딩 외에 외부 네트워크/업로드 호출이 없는가? (CLAUDE.md CRITICAL)
   - 매핑 타깃 카테고리가 step 2 규칙 엔진의 카테고리와 일치하는가?
3. `phases/0-mvp/index.json`의 step 3을 업데이트한다:
   - 성공 → `"completed"` + `"summary"`에 `classifyImage`/`mapLabelToCategory`/`demoSamples` 경로와 매핑 커버리지를 한 줄 요약
   - 3회 실패 → `"error"` + `"error_message"`
   - 개입 필요 → `"blocked"` + `"blocked_reason"`

## 금지사항

- 유료 Vision API / 외부 추론 서비스 / 이미지 업로드를 추가하지 마라. 이유: CLAUDE.md CRITICAL. 모든 추론은 브라우저 내.
- 모델을 매 호출마다 재로딩하지 마라. 이유: 성능. 싱글턴으로 1회 로드.
- node 테스트에서 실제 MobileNet 추론을 실행하지 마라. 이유: 무겁고 DOM/WebGL 의존, CI 불안정.
- UI 컴포넌트를 만들지 마라. 이유: 이 step은 services/lib/data 전용.
- 기존 테스트를 깨뜨리지 마라.
