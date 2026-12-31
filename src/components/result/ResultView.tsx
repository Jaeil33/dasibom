import type {
  DiagnosisResult,
  RecognizedItem,
  RepairDifficulty,
} from "../../types";
import { Badge, Button, Card, ProgressCircle, SectionTitle } from "../ui";
import type { BadgeTone } from "../ui";
import { formatCostRange, formatPercent } from "../../lib/format";

export interface ResultViewProps {
  /** 규칙 엔진이 산출한 진단 결과 (이 컴포넌트는 계산하지 않고 표시만 한다) */
  result: DiagnosisResult;
  /** 인식·매핑된 물건 (제품명/신뢰도 참고 표기용) */
  item: RecognizedItem;
  /** "다시 진단하기" 콜백 */
  onRestart?: () => void;
}

/** 난이도 → 한글 라벨. */
const DIFFICULTY_LABELS: Record<RepairDifficulty, string> = {
  easy: "쉬움",
  medium: "보통",
  hard: "어려움",
};

/** 난이도 → Badge 색조 (쉬움=green, 보통=amber, 어려움=red). */
const DIFFICULTY_TONES: Record<RepairDifficulty, BadgeTone> = {
  easy: "green",
  medium: "amber",
  hard: "red",
};

/**
 * 진단 결과 화면 (프레젠테이션 전용).
 * 전달받은 {@link DiagnosisResult} 를 표시만 한다 — 진단 계산은 하지 않는다.
 * 추정치 고지를 항상 노출한다 (CLAUDE.md CRITICAL).
 */
export function ResultView({ result, item, onRestart }: ResultViewProps) {
  const isDiy = result.recommendation === "diy";

  return (
    <div className="space-y-4">
      {/* 1. 수리 가능성 강조 + 추정치 고지 */}
      <Card className="flex flex-col items-center text-center">
        <ProgressCircle value={result.repairProbability} label="수리 가능성" />
        <p className="mt-3 text-xs text-neutral-500">
          수리 가능성·비용은 추정치입니다. 확정 견적이 아닙니다.
        </p>
      </Card>

      {/* 2. 제품명 */}
      <Card>
        <SectionTitle>진단 대상</SectionTitle>
        <p className="mt-2 text-2xl font-bold text-neutral-900">
          {result.productName}
        </p>
        <p className="mt-1 text-xs text-neutral-500">
          인식 결과: {item.displayName} · 신뢰도 {formatPercent(item.confidence * 100)}
        </p>
      </Card>

      {/* 3. 예상 고장 원인 */}
      <Card>
        <SectionTitle>예상 고장 원인</SectionTitle>
        <ul className="mt-2 space-y-1.5">
          {result.likelyCauses.map((cause) => (
            <li
              key={cause}
              className="flex gap-2 text-sm text-neutral-700 leading-relaxed"
            >
              <span aria-hidden className="text-[#16A34A]">
                •
              </span>
              <span>{cause}</span>
            </li>
          ))}
        </ul>
      </Card>

      {/* 4. 예상 수리 비용 + 5. 난이도 */}
      <Card>
        <SectionTitle>예상 수리 비용</SectionTitle>
        <p className="mt-2 text-xl font-bold text-neutral-900">
          {formatCostRange(result.estimatedCost)}
        </p>
        <p className="mt-1 text-xs text-neutral-500">추정 비용입니다.</p>

        <div className="mt-4 flex items-center justify-between">
          <span className="text-sm text-neutral-700">수리 난이도</span>
          <Badge tone={DIFFICULTY_TONES[result.difficulty]}>
            {DIFFICULTY_LABELS[result.difficulty]}
          </Badge>
        </div>
      </Card>

      {/* 6. 필요한 도구 */}
      <Card>
        <SectionTitle>필요한 도구</SectionTitle>
        <ul className="mt-2 flex flex-wrap gap-2">
          {result.tools.map((tool) => (
            <li
              key={tool}
              className="rounded-full bg-neutral-100 px-3 py-1 text-xs text-neutral-700"
            >
              {tool}
            </li>
          ))}
        </ul>
      </Card>

      {/* 7. 추천 수리 방법 */}
      <Card>
        <SectionTitle>추천 수리 방법</SectionTitle>
        <ol className="mt-2 space-y-2">
          {result.repairMethod.map((step, index) => (
            <li key={step} className="flex gap-3 text-sm text-neutral-700 leading-relaxed">
              <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-[#ECFDF3] text-xs font-semibold text-[#15803D]">
                {index + 1}
              </span>
              <span className="pt-0.5">{step}</span>
            </li>
          ))}
        </ol>
      </Card>

      {/* 8. 권장 */}
      <Card
        className={
          isDiy ? "border-[#16A34A] bg-[#ECFDF3]" : "border-amber-300 bg-amber-50"
        }
      >
        <SectionTitle>{isDiy ? "직접 수리 추천" : "전문가 수리 권장"}</SectionTitle>
        <p className="mt-2 text-sm text-neutral-700 leading-relaxed">
          {isDiy
            ? "난이도와 수리 가능성을 고려할 때, 위 방법으로 직접 수리를 시도해볼 만합니다."
            : "난이도가 높거나 수리 가능성이 낮아, 전문가에게 맡기는 편을 권장합니다."}
        </p>
      </Card>

      {/* 9. 다시 진단하기 */}
      {onRestart ? (
        <Button variant="secondary" fullWidth onClick={onRestart}>
          다시 진단하기
        </Button>
      ) : null}
    </div>
  );
}

export default ResultView;
