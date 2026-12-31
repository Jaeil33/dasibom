/**
 * 수리 진단 규칙 테이블 (시연용 추정치).
 *
 * 각 행은 (카테고리 + 증상) 조합에 대한 산출값을 담는다.
 * 값은 모두 **추정치**이며, 현실적으로 그럴듯한 범위로 정한 것일 뿐
 * 확정 견적이 아니다. (근거는 각 증상 주석 참고)
 *
 * 이 파일은 순수 데이터만 담는다 (DOM·React·모델 의존 없음).
 */

import type { ItemCategory, RepairRule, Symptom } from "../types";

/**
 * 카테고리별 선택 가능한 증상 목록.
 * UI(증상 선택지)와 규칙 조회가 공통으로 사용한다.
 * 증상 id 는 전역에서 유일하도록 `<category>-<slug>` 규칙을 따른다.
 */
export const SYMPTOMS_BY_CATEGORY: Record<
  Exclude<ItemCategory, "unknown">,
  Symptom[]
> = {
  smartphone: [
    { id: "smartphone-cracked-screen", label: "화면이 깨짐", categories: ["smartphone"] },
    { id: "smartphone-battery-drain", label: "배터리가 빨리 닳음", categories: ["smartphone"] },
    { id: "smartphone-no-charge", label: "충전이 안 됨", categories: ["smartphone"] },
    { id: "smartphone-no-power", label: "전원이 안 켜짐", categories: ["smartphone"] },
  ],
  laptop: [
    { id: "laptop-no-power", label: "전원이 안 켜짐", categories: ["laptop"] },
    { id: "laptop-overheating", label: "과열·팬 소음이 심함", categories: ["laptop"] },
    { id: "laptop-battery-drain", label: "배터리가 빨리 닳음", categories: ["laptop"] },
    { id: "laptop-broken-key", label: "키보드 일부 키가 안 됨", categories: ["laptop"] },
  ],
  headphones: [
    { id: "headphones-one-side-silent", label: "한쪽에서 소리가 안 남", categories: ["headphones"] },
    { id: "headphones-no-charge", label: "충전이 안 됨", categories: ["headphones"] },
    { id: "headphones-crackling", label: "소리가 지직거림", categories: ["headphones"] },
  ],
  chair: [
    { id: "chair-wobbly-leg", label: "다리가 흔들림", categories: ["chair"] },
    { id: "chair-broken-caster", label: "바퀴가 빠지거나 안 굴러감", categories: ["chair"] },
    { id: "chair-torn-fabric", label: "시트·패브릭이 찢어짐", categories: ["chair"] },
    { id: "chair-sinking-seat", label: "좌석이 내려앉음(가스실린더)", categories: ["chair"] },
  ],
  lamp: [
    { id: "lamp-no-light", label: "불이 안 들어옴", categories: ["lamp"] },
    { id: "lamp-flickering", label: "불이 깜빡임", categories: ["lamp"] },
    { id: "lamp-loose-switch", label: "스위치가 헐겁거나 안 먹힘", categories: ["lamp"] },
  ],
  fan: [
    { id: "fan-no-spin", label: "날개가 안 돌아감", categories: ["fan"] },
    { id: "fan-noisy", label: "소음·덜컹거림이 심함", categories: ["fan"] },
    { id: "fan-weak-wind", label: "바람이 약함", categories: ["fan"] },
    { id: "fan-broken-switch", label: "버튼·스위치가 안 먹힘", categories: ["fan"] },
  ],
};

/**
 * 규칙 테이블.
 * 각 행은 단일 증상에 대응한다. 여러 증상 선택 시 diagnose() 가 행들을 합성한다.
 * `symptomIds` 가 비어 있으면 해당 카테고리의 폴백(증상 무관) 규칙이다.
 */
export const REPAIR_RULES: RepairRule[] = [
  // ───────────── smartphone ─────────────
  {
    // 사설 수리 기준 액정 교체는 흔하지만 비용이 큰 편. 부품 교체로 대부분 복구 가능.
    category: "smartphone",
    symptomIds: ["smartphone-cracked-screen"],
    likelyCauses: ["낙하·충격으로 인한 디스플레이(액정) 파손"],
    repairProbability: 80,
    estimatedCost: { min: 70000, max: 250000, currency: "KRW" },
    difficulty: "hard",
    tools: ["정밀 드라이버 세트", "흡착기", "스패철(여는 도구)", "교체용 디스플레이 모듈"],
    repairMethod: [
      "전원을 끄고 뒷면/화면을 가열해 접착을 분리한다",
      "흡착기와 스패철로 파손된 패널을 조심히 분리한다",
      "커넥터를 분리하고 새 디스플레이 모듈로 교체한다",
      "조립 후 터치·화면 표시를 점검한다",
    ],
    recommendation: "professional",
  },
  {
    // 배터리 소모는 소모품 교체로 해결되는 경우가 많아 가능성 높음.
    category: "smartphone",
    symptomIds: ["smartphone-battery-drain"],
    likelyCauses: ["배터리 수명 저하(사이클 누적)", "백그라운드 앱 과다"],
    repairProbability: 75,
    estimatedCost: { min: 40000, max: 120000, currency: "KRW" },
    difficulty: "medium",
    tools: ["정밀 드라이버 세트", "스패철", "교체용 배터리"],
    repairMethod: [
      "설정에서 배터리 상태·사용량을 먼저 점검한다",
      "필요 시 전원을 끄고 후면 커버를 분리한다",
      "기존 배터리를 떼고 정품/호환 배터리로 교체한다",
      "조립 후 충전·사용 시간을 확인한다",
    ],
    recommendation: "professional",
  },
  {
    // 충전 불량은 케이블/포트 청소 등 간단 조치로 해결될 여지가 커 가능성 높음.
    category: "smartphone",
    symptomIds: ["smartphone-no-charge"],
    likelyCauses: ["충전 케이블·어댑터 불량", "충전 포트 이물질·접촉 불량"],
    repairProbability: 70,
    estimatedCost: { min: 0, max: 90000, currency: "KRW" },
    difficulty: "easy",
    tools: ["다른 정품 충전 케이블/어댑터", "충전 포트 청소용 솔·에어"],
    repairMethod: [
      "다른 정품 케이블·어댑터로 교차 테스트한다",
      "충전 포트의 먼지·이물질을 부드럽게 제거한다",
      "그래도 안 되면 충전 포트(부품) 교체를 검토한다",
    ],
    recommendation: "diy",
  },
  {
    // 전원 불량은 메인보드 문제일 수 있어 난이도 높고 가능성 중간.
    category: "smartphone",
    symptomIds: ["smartphone-no-power"],
    likelyCauses: ["배터리 완전 방전", "전원부·메인보드 고장"],
    repairProbability: 45,
    estimatedCost: { min: 0, max: 200000, currency: "KRW" },
    difficulty: "hard",
    tools: ["정품 충전기", "정밀 드라이버 세트"],
    repairMethod: [
      "충전기를 연결해 30분 이상 충전 후 재시도한다",
      "강제 재부팅(전원+볼륨)을 시도한다",
      "반응이 없으면 전문가에게 메인보드 점검을 맡긴다",
    ],
    recommendation: "professional",
  },

  // ───────────── laptop ─────────────
  {
    category: "laptop",
    symptomIds: ["laptop-no-power"],
    likelyCauses: ["어댑터·충전 불량", "메인보드·전원부 고장"],
    repairProbability: 50,
    estimatedCost: { min: 0, max: 250000, currency: "KRW" },
    difficulty: "hard",
    tools: ["정품 어댑터", "정밀 드라이버 세트"],
    repairMethod: [
      "다른 정품 어댑터로 전원 공급을 확인한다",
      "배터리 분리 후 어댑터만으로 부팅을 시도한다",
      "반응이 없으면 메인보드 점검을 전문가에게 맡긴다",
    ],
    recommendation: "professional",
  },
  {
    // 과열은 청소·써멀구리스 교체로 개선되는 경우가 많아 가능성 높음.
    category: "laptop",
    symptomIds: ["laptop-overheating"],
    likelyCauses: ["방열판·팬 먼지 누적", "써멀 구리스 경화"],
    repairProbability: 80,
    estimatedCost: { min: 10000, max: 80000, currency: "KRW" },
    difficulty: "medium",
    tools: ["정밀 드라이버 세트", "압축 공기", "써멀 구리스"],
    repairMethod: [
      "전원을 끄고 하판을 분리한다",
      "팬·방열판의 먼지를 압축 공기로 제거한다",
      "필요 시 CPU/GPU 써멀 구리스를 재도포한다",
      "조립 후 온도·팬 소음을 확인한다",
    ],
    recommendation: "diy",
  },
  {
    category: "laptop",
    symptomIds: ["laptop-battery-drain"],
    likelyCauses: ["배터리 수명 저하", "전력 설정·백그라운드 부하"],
    repairProbability: 75,
    estimatedCost: { min: 50000, max: 150000, currency: "KRW" },
    difficulty: "medium",
    tools: ["정밀 드라이버 세트", "교체용 배터리"],
    repairMethod: [
      "배터리 상태(사이클·용량)를 먼저 점검한다",
      "전원 절전 설정과 백그라운드 앱을 조정한다",
      "필요 시 하판을 열어 배터리를 교체한다",
    ],
    recommendation: "diy",
  },
  {
    category: "laptop",
    symptomIds: ["laptop-broken-key"],
    likelyCauses: ["키캡·키 메커니즘 손상", "키보드 모듈 접촉 불량"],
    repairProbability: 70,
    estimatedCost: { min: 5000, max: 120000, currency: "KRW" },
    difficulty: "medium",
    tools: ["키캡 분리 도구", "교체용 키캡/키보드 모듈"],
    repairMethod: [
      "해당 키캡을 분리해 이물질·메커니즘을 점검한다",
      "손상된 키캡·버클을 교체한다",
      "다수 키가 안 되면 키보드 모듈 교체를 검토한다",
    ],
    recommendation: "diy",
  },

  // ───────────── headphones ─────────────
  {
    category: "headphones",
    symptomIds: ["headphones-one-side-silent"],
    likelyCauses: ["케이블 단선(유선)", "드라이버·접점 불량"],
    repairProbability: 60,
    estimatedCost: { min: 0, max: 50000, currency: "KRW" },
    difficulty: "medium",
    tools: ["인두기", "멀티미터", "교체용 케이블"],
    repairMethod: [
      "다른 기기·케이블로 한쪽 무음이 재현되는지 확인한다",
      "유선이면 단선 구간을 찾아 재납땜하거나 케이블을 교체한다",
      "무선이면 좌우 밸런스·펌웨어·재페어링을 점검한다",
    ],
    recommendation: "diy",
  },
  {
    category: "headphones",
    symptomIds: ["headphones-no-charge"],
    likelyCauses: ["충전 케이블·접점 불량", "내장 배터리 수명 저하"],
    repairProbability: 55,
    estimatedCost: { min: 0, max: 60000, currency: "KRW" },
    difficulty: "medium",
    tools: ["다른 충전 케이블", "접점 청소용 솔"],
    repairMethod: [
      "다른 케이블로 충전을 교차 테스트한다",
      "충전 단자의 이물질을 제거한다",
      "그래도 안 되면 배터리 교체(전문가)를 검토한다",
    ],
    recommendation: "diy",
  },
  {
    category: "headphones",
    symptomIds: ["headphones-crackling"],
    likelyCauses: ["접점·커넥터 산화", "드라이버 손상"],
    repairProbability: 50,
    estimatedCost: { min: 0, max: 40000, currency: "KRW" },
    difficulty: "medium",
    tools: ["접점 부활제", "인두기"],
    repairMethod: [
      "플러그·단자를 청소하고 접점을 점검한다",
      "케이블을 흔들며 지직거림 구간을 찾는다",
      "접점·케이블 교체로도 안 되면 드라이버 손상을 의심한다",
    ],
    recommendation: "diy",
  },

  // ───────────── chair ─────────────
  {
    category: "chair",
    symptomIds: ["chair-wobbly-leg"],
    likelyCauses: ["결합 나사 풀림", "다리 연결부 마모"],
    repairProbability: 90,
    estimatedCost: { min: 0, max: 20000, currency: "KRW" },
    difficulty: "easy",
    tools: ["드라이버", "렌치", "목공용 접착제"],
    repairMethod: [
      "흔들리는 다리의 나사·볼트를 조인다",
      "헐거운 연결부는 접착·보강한다",
      "부품이 파손됐으면 해당 부품만 교체한다",
    ],
    recommendation: "diy",
  },
  {
    category: "chair",
    symptomIds: ["chair-broken-caster"],
    likelyCauses: ["캐스터(바퀴) 마모·파손"],
    repairProbability: 90,
    estimatedCost: { min: 5000, max: 25000, currency: "KRW" },
    difficulty: "easy",
    tools: ["교체용 캐스터", "고무망치"],
    repairMethod: [
      "파손된 캐스터를 당겨 분리한다",
      "규격에 맞는 새 캐스터를 끼워 넣는다",
      "모든 바퀴가 잘 굴러가는지 확인한다",
    ],
    recommendation: "diy",
  },
  {
    category: "chair",
    symptomIds: ["chair-torn-fabric"],
    likelyCauses: ["패브릭·가죽 마모·찢어짐"],
    repairProbability: 65,
    estimatedCost: { min: 10000, max: 80000, currency: "KRW" },
    difficulty: "medium",
    tools: ["리페어 패치·전용 테이프", "타카(선택)", "교체용 커버"],
    repairMethod: [
      "작은 찢어짐은 전용 패치·보수 키트로 메운다",
      "범위가 넓으면 커버·시트를 교체한다",
      "마감을 정리해 재사용한다",
    ],
    recommendation: "diy",
  },
  {
    category: "chair",
    symptomIds: ["chair-sinking-seat"],
    likelyCauses: ["가스 실린더(리프트) 누유·고장"],
    repairProbability: 85,
    estimatedCost: { min: 10000, max: 30000, currency: "KRW" },
    difficulty: "medium",
    tools: ["교체용 가스 실린더", "고무망치", "파이프 렌치"],
    repairMethod: [
      "의자를 뒤집어 기존 가스 실린더를 분리한다",
      "규격에 맞는 새 실린더로 교체한다",
      "높이 조절이 정상 동작하는지 확인한다",
    ],
    recommendation: "diy",
  },

  // ───────────── lamp ─────────────
  {
    category: "lamp",
    symptomIds: ["lamp-no-light"],
    likelyCauses: ["전구 수명 끝", "소켓·플러그 접촉 불량"],
    repairProbability: 85,
    estimatedCost: { min: 2000, max: 20000, currency: "KRW" },
    difficulty: "easy",
    tools: ["교체용 전구", "드라이버"],
    repairMethod: [
      "전구를 새 것으로 교체해 본다",
      "콘센트·플러그·소켓 접촉을 점검한다",
      "그래도 안 되면 배선·스위치를 점검한다",
    ],
    recommendation: "diy",
  },
  {
    category: "lamp",
    symptomIds: ["lamp-flickering"],
    likelyCauses: ["전구 수명 저하", "접촉 불량·배선 헐거움"],
    repairProbability: 75,
    estimatedCost: { min: 2000, max: 25000, currency: "KRW" },
    difficulty: "easy",
    tools: ["교체용 전구", "드라이버"],
    repairMethod: [
      "전구를 단단히 조이거나 교체한다",
      "소켓·배선 접촉을 점검한다",
      "디머(밝기 조절)와 전구 호환 여부를 확인한다",
    ],
    recommendation: "diy",
  },
  {
    category: "lamp",
    symptomIds: ["lamp-loose-switch"],
    likelyCauses: ["스위치 접점 마모", "내부 배선 단선"],
    repairProbability: 70,
    estimatedCost: { min: 3000, max: 20000, currency: "KRW" },
    difficulty: "medium",
    tools: ["교체용 스위치", "드라이버", "인두기"],
    repairMethod: [
      "플러그를 뽑고 스위치 부위를 분해한다",
      "접점을 청소하거나 스위치를 교체한다",
      "배선을 재연결하고 절연 후 조립한다",
    ],
    recommendation: "diy",
  },

  // ───────────── fan ─────────────
  {
    category: "fan",
    symptomIds: ["fan-no-spin"],
    likelyCauses: ["모터·축 고착(윤활 부족)", "전원·스위치 접촉 불량"],
    repairProbability: 65,
    estimatedCost: { min: 0, max: 40000, currency: "KRW" },
    difficulty: "medium",
    tools: ["드라이버", "윤활유", "청소용 솔"],
    repairMethod: [
      "플러그·스위치 접촉과 전원을 먼저 점검한다",
      "앞망·날개를 분리해 축에 윤활유를 도포한다",
      "그래도 안 돌면 모터·콘덴서 점검을 검토한다",
    ],
    recommendation: "diy",
  },
  {
    category: "fan",
    symptomIds: ["fan-noisy"],
    likelyCauses: ["날개·결합부 헐거움", "축 윤활 부족·먼지"],
    repairProbability: 80,
    estimatedCost: { min: 0, max: 20000, currency: "KRW" },
    difficulty: "easy",
    tools: ["드라이버", "청소용 솔", "윤활유"],
    repairMethod: [
      "앞망과 날개를 분리해 먼지를 청소한다",
      "날개·고정 너트의 결합을 조인다",
      "축에 윤활유를 소량 도포 후 조립한다",
    ],
    recommendation: "diy",
  },
  {
    category: "fan",
    symptomIds: ["fan-weak-wind"],
    likelyCauses: ["날개·망 먼지 누적", "모터 출력 저하"],
    repairProbability: 70,
    estimatedCost: { min: 0, max: 30000, currency: "KRW" },
    difficulty: "easy",
    tools: ["드라이버", "청소용 솔"],
    repairMethod: [
      "날개와 앞뒤 망의 먼지를 깨끗이 청소한다",
      "날개 고정 상태를 점검·조립한다",
      "개선이 없으면 모터·콘덴서 노후를 의심한다",
    ],
    recommendation: "diy",
  },
  {
    category: "fan",
    symptomIds: ["fan-broken-switch"],
    likelyCauses: ["버튼·스위치 접점 불량", "내부 배선 단선"],
    repairProbability: 65,
    estimatedCost: { min: 2000, max: 25000, currency: "KRW" },
    difficulty: "medium",
    tools: ["드라이버", "교체용 스위치", "인두기"],
    repairMethod: [
      "플러그를 뽑고 스위치부를 분해한다",
      "접점을 청소하거나 스위치를 교체한다",
      "배선 연결을 확인하고 조립한다",
    ],
    recommendation: "diy",
  },
];

/**
 * 카테고리별 폴백 규칙(증상 무관).
 * 매칭되는 증상 규칙이 없을 때, 그리고 `unknown` 카테고리에 사용한다.
 * 보수적으로 낮은 확신·전문가 권장 값을 담는다.
 */
export const FALLBACK_RULE: RepairRule = {
  category: "unknown",
  symptomIds: [],
  likelyCauses: ["제공된 정보만으로는 원인을 특정하기 어렵습니다"],
  repairProbability: 40,
  estimatedCost: { min: 0, max: 100000, currency: "KRW" },
  difficulty: "medium",
  tools: ["기본 공구 세트"],
  repairMethod: [
    "제품 모델명과 증상을 메모해 둔다",
    "제조사 고객센터나 가까운 수리점에 문의한다",
    "간단한 점검(전원·케이블·먼지)부터 시도한다",
  ],
  recommendation: "professional",
};

/**
 * 특정 카테고리의 선택 가능한 증상 목록을 반환한다.
 * `unknown` 이거나 미정의 카테고리는 빈 배열을 반환한다.
 */
export function getSymptomsForCategory(category: ItemCategory): Symptom[] {
  if (category === "unknown") return [];
  return SYMPTOMS_BY_CATEGORY[category] ?? [];
}
