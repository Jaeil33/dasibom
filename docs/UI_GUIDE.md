# UI 디자인 가이드

친환경 화이트 + 그린, 토스처럼 직관적이고 깔끔한 **라이트 테마 · 모바일 우선** 반응형 웹.

## 디자인 원칙
1. 토스처럼 "한 번에 하나"를 묻는다. 한 화면에 한 가지 행동/정보에 집중시킨다.
2. 수리 가능성(%)이 주인공이다. 원형 그래프로 크게, 색으로 즉시 읽히게 한다.
3. 친환경 신뢰감 — 넉넉한 여백, 부드러운 그린 포인트, 과장 없는 담백한 카피.

## AI 슬롭 안티패턴 — 하지 마라
| 금지 사항 | 이유 |
|-----------|------|
| backdrop-filter: blur() (글래스모피즘) | AI 템플릿의 가장 흔한 징후 |
| gradient-text (배경 그라데이션 텍스트) | AI SaaS 랜딩의 1번 특징 |
| "Powered by AI" 배지 | 장식일 뿐 사용자 가치 없음 |
| box-shadow 글로우 애니메이션 | 네온 글로우 = AI 슬롭 |
| 보라/인디고 브랜드 색상 | "AI = 보라색" 클리셰 (이 제품은 그린) |
| 모든 카드 동일한 rounded-2xl 남발 | 균일한 둥근 모서리는 템플릿 느낌 |
| 배경 gradient orb (blur-3xl 원형) | 모든 AI 랜딩에 있는 장식 |

## 색상
### 배경
| 용도 | 값 |
|------|------|
| 페이지 | #F6FAF7 (화이트-그린 틴트) |
| 카드 | #FFFFFF |

### 텍스트
| 용도 | 값 |
|------|------|
| 주 텍스트 | #111827 (neutral-900) |
| 본문 | #374151 (neutral-700) |
| 보조 | #6B7280 (neutral-500) |
| 비활성 | #9CA3AF (neutral-400) |

### 데이터/시맨틱 색상
| 용도 | 값 |
|------|------|
| 브랜드/주요 (그린) | #16A34A (green-600) |
| 수리 가능성 높음 | #22C55E (green-500) |
| 수리 가능성 보통 | #F59E0B (amber-500) |
| 수리 가능성 낮음 | #EF4444 (red-500) |
| 경계선 | #E5E7EB (neutral-200) |

## 컴포넌트
### 카드
```
rounded-2xl bg-white border border-neutral-200 p-5 (그림자는 약하게: shadow-sm)
```
### 버튼
```
Primary: rounded-xl bg-[#16A34A] text-white font-semibold py-3.5 active:bg-[#15803D]
Secondary: rounded-xl bg-[#ECFDF3] text-[#15803D] py-3.5
Text:    text-neutral-500 active:text-neutral-700
```
(모바일 터치 대상: 최소 높이 48px, hover 대신 active 우선)
### 입력 필드
```
rounded-xl bg-white border border-neutral-200 px-4 py-3 focus:border-[#16A34A]
```
### 원형 그래프 (수리 가능성)
- SVG `<circle>` 두 겹(트랙 + 진행). stroke-linecap: round.
- 진행 색은 가능성 구간에 따라 높음/보통/낮음 색을 적용.
- 중앙에 % 숫자(text-4xl font-bold)와 라벨.

## 레이아웃
- 전체 너비: max-w-md (모바일 폭) 중앙 배치, px-4.
- 세로 흐름 기본. 섹션 간 space-y-4 ~ space-y-6.
- 하단 주요 액션 버튼은 넓게(w-full).

## 타이포그래피
| 용도 | 스타일 |
|------|--------|
| 화면 제목 | text-2xl font-bold text-neutral-900 |
| 섹션/카드 제목 | text-base font-semibold text-neutral-900 |
| 본문 | text-sm text-neutral-700 leading-relaxed |
| 보조/고지 | text-xs text-neutral-500 |

## 애니메이션
- 허용: fade-in (0.3s), slide-up (0.3s), 로딩 스피너/프로그레스 회전, 원형 그래프 stroke-dashoffset 트랜지션(0.8s ease-out).
- 그 외 모든 장식 애니메이션 금지.

## 아이콘
- SVG 인라인, strokeWidth 1.5, currentColor.
- 아이콘을 둥근 배경 박스로 감싸지 않는다.

## 고지(Disclaimer) 표기
- 수리 가능성·비용 근처에 항상 "추정치입니다" 류의 안내를 text-xs text-neutral-500로 노출.
