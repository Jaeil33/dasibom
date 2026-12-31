# 아키텍처

## 디렉토리 구조
```
src/
├── components/        # UI 컴포넌트 (React)
│   ├── ui/            # 공용 프리미티브 (Button, Card, ProgressCircle, Loading 등)
│   ├── capture/       # 사진 촬영/업로드 입력
│   ├── symptom/       # 증상 입력 · 추가 질문
│   └── result/        # 진단 결과 표시
├── types/             # TypeScript 타입 정의 (도메인 모델)
├── lib/               # 순수 로직: 규칙 엔진, 라벨→카테고리 매핑, 유틸
├── services/          # 외부 모델 래퍼 (TensorFlow.js MobileNet)
├── data/              # 규칙 정의 테이블, 데모 샘플 메타데이터
├── App.tsx            # 진단 플로우 오케스트레이션 (상태 머신)
└── main.tsx           # 엔트리
```
정적 자산(데모 샘플 이미지 등)은 `public/`에 둔다.

## 패턴
- 단일 페이지 SPA. 화면 전환은 라우터 없이 플로우 상태(state machine)로 처리한다.
- 레이어 의존 방향: `components → lib/services → types`. `lib`는 React/DOM/모델에 의존하지 않는 순수 함수.
- 규칙 엔진은 입력(인식 카테고리 + 증상) → 출력(진단 결과)의 결정적(deterministic) 순수 함수.

## 데이터 흐름
```
[사진 촬영/업로드 또는 데모 샘플 선택]
        ↓ (HTMLImageElement / File)
services/recognition (MobileNet, 브라우저 내 추론)
        ↓ top-k 라벨 + confidence
lib/mapping (ImageNet 라벨 → 수리 카테고리)
        ↓ RecognizedItem
[증상 입력 / 추가 질문]  ← lib/rules 가 필요한 추가 질문 산출
        ↓ RecognizedItem + Symptom[]
lib/rules (규칙 엔진)
        ↓ DiagnosisResult
components/result (원형 그래프 + 상세, 추정치 고지)
```
- 모든 단계는 클라이언트에서 수행된다. 네트워크 호출은 (최초) 모델 가중치 로딩을 제외하면 없다.

## 상태 관리
- 플로우 상태(단계: idle → recognizing → symptom → diagnosing → result)와 중간 산출물은 `App.tsx`의 `useReducer`로 관리.
- 전역 상태 라이브러리는 쓰지 않는다 (MVP 범위).
- 모델 인스턴스는 `services`에서 모듈 싱글턴으로 1회 로드 후 재사용.
