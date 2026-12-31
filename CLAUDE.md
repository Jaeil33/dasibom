# 프로젝트: 다시봄 (Dasibom)

사진 한 장으로 고장 난 물건의 **수리 가능성**을 진단해, 버리기 전에 고쳐 쓰도록 돕는 웹 MVP.

## 기술 스택
- Vite + React 18 (SPA, 백엔드 없음)
- TypeScript (strict mode)
- Tailwind CSS
- TensorFlow.js + @tensorflow-models/mobilenet (브라우저 내 이미지 인식)
- Vitest + @testing-library/react (테스트)

## 아키텍처 규칙
- CRITICAL: 유료 API를 호출하지 마라. 외부 네트워크 의존(결제·API 키 필요 서비스)을 추가하지 마라. 모든 추론은 브라우저 안에서 끝난다. 이유: "API 결제 없이 실행"이 제품의 핵심 제약이다.
- CRITICAL: 이미지는 사용자 기기를 벗어나지 않는다. 사진을 서버/외부로 업로드하지 마라. 이유: 백엔드가 없고, 프라이버시가 친환경 신뢰의 전제다.
- CRITICAL: 수리 가능성·예상 비용 등 "추정치"에는 항상 추정임을 알리는 문구를 UI에 함께 노출하라. 이유: 사용자가 확정 견적으로 오인하면 안 된다.
- 레이어 분리: 타입은 `src/types/`, 순수 로직(규칙 엔진)은 `src/lib/`, 외부 모델 래퍼는 `src/services/`, UI는 `src/components/`에 둔다.
- 규칙 엔진(`src/lib/`)은 DOM·모델·React에 의존하지 않는 순수 함수로 유지하라. 이유: 테스트 용이성과 재사용성.

## 개발 프로세스
- CRITICAL: 새 기능(특히 규칙 엔진·매핑 로직) 구현 시 테스트를 먼저 작성하고, 통과하는 구현을 작성하라 (TDD). UI 컴포넌트는 핵심 상태 전이·렌더 조건에 한해 테스트한다.
- 커밋 메시지는 conventional commits 형식(feat:, fix:, docs:, refactor:, test:, chore:)을 따른다.

## 명령어
npm run dev      # 개발 서버
npm run build    # tsc 타입체크 + vite 프로덕션 빌드
npm run lint     # ESLint
npm run test     # Vitest (CI 모드: vitest run)
