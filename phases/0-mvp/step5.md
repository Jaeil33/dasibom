# Step 5: capture-input

## 읽어야 할 파일

먼저 아래를 읽고 설계 의도를 파악하라:

- `/CLAUDE.md` — CRITICAL: 이미지 기기 외부 반출 금지
- `/docs/PRD.md` — 핵심기능 1(촬영/업로드), 데모 모드
- `/docs/UI_GUIDE.md` — 입력/버튼 스타일, 모바일 우선
- `/docs/ARCHITECTURE.md` — `src/components/capture/`, 데이터 흐름
- `/src/types/index.ts` — `DemoSample`
- `/src/data/demoSamples.ts` — 데모 프리셋 (step 3)
- `/src/components/ui/index.ts` — Button/Card 등 공용 컴포넌트 (step 4)

## 작업

`src/components/capture/` 에 사진 입력 컴포넌트를 만든다. 로딩 애니메이션·진단 로직은 넣지 않는다(입력 수집만).

1. **CaptureInput** (`CaptureInput.tsx`):
   - props:
     - `onImageSelected: (payload: { element: HTMLImageElement; previewUrl: string }) => void` — 촬영/업로드 이미지가 준비되면 호출.
     - `onDemoSelected: (sample: DemoSample) => void` — 데모 샘플 선택 시 호출.
   - 기능:
     - **카메라 촬영**: `<input type="file" accept="image/*" capture="environment">`로 모바일 후면 카메라 유도.
     - **파일 업로드**: `<input type="file" accept="image/*">`.
     - 선택된 파일을 `URL.createObjectURL` 또는 FileReader로 읽어 `HTMLImageElement`를 만들고(`decode()`/onload 보장) 미리보기와 함께 `onImageSelected` 호출.
     - **데모 모드**: `demoSamples`를 썸네일 목록으로 보여주고, 선택 시 `onDemoSelected` 호출.
     - UI는 UI_GUIDE를 따르고 step 4의 Button/Card를 재사용한다. 모바일 우선, 큰 터치 타깃.
   - **이미지는 어떤 경우에도 네트워크로 업로드하지 마라.** 로컬 ObjectURL/DataURL만 사용.

2. **ImagePreview** (`ImagePreview.tsx`, 선택 분리 가능): 선택된 이미지 미리보기 + "다시 선택" 액션.

필요하면 `src/components/capture/index.ts`로 re-export.

**테스트** — `CaptureInput.test.tsx`:
- 데모 샘플을 클릭하면 `onDemoSelected`가 해당 샘플로 호출되는지(Testing Library + fireEvent).
- 파일 input이 존재하고 `accept="image/*"`인지.
- (파일 업로드 → onImageSelected 흐름은 jsdom에서 이미지 로드가 제한적이므로, 가능한 범위에서만 검증하고 무리하지 마라.)

## Acceptance Criteria

```bash
npm run build   # 타입 에러 없음
npm run lint    # lint 에러 없음
npm test        # capture 테스트 통과, 기존 테스트 유지
```

## 검증 절차

1. 위 AC 커맨드를 실행한다.
2. 체크리스트:
   - 컴포넌트가 `src/components/capture/`에 위치하고 step 4의 ui 컴포넌트를 재사용하는가?
   - 이미지가 로컬(ObjectURL/DataURL)에서만 처리되고 네트워크 업로드가 없는가? (CLAUDE.md CRITICAL)
   - 데모 샘플이 `src/data/demoSamples.ts`에서 왔는가?
   - UI_GUIDE 색/버튼/모바일 규칙을 따르는가?
3. `phases/0-mvp/index.json`의 step 5를 업데이트한다:
   - 성공 → `"completed"` + `"summary"`에 CaptureInput의 props 계약과 경로를 한 줄 요약
   - 3회 실패 → `"error"` + `"error_message"`
   - 개입 필요 → `"blocked"` + `"blocked_reason"`

## 금지사항

- 이미지를 서버/외부로 전송하지 마라. 이유: CLAUDE.md CRITICAL(기기 외부 반출 금지), 백엔드 없음.
- 여기서 MobileNet을 호출하거나 진단을 실행하지 마라. 이유: 이 컴포넌트는 입력 수집만. 인식 호출은 step 7 플로우에서 배선.
- 전역 상태 라이브러리를 도입하지 마라. 이유: ARCHITECTURE상 플로우 상태는 App의 useReducer.
- 기존 테스트를 깨뜨리지 마라.
