/** 수리 가능성 구간 임계값. 이 값 이상이면 해당 구간. */
export const PROGRESS_THRESHOLDS = {
  /** 높음 구간 하한 (이상) */
  high: 70,
  /** 보통 구간 하한 (이상) */
  medium: 40,
} as const;

/** 수리 가능성 구간 식별자. */
export type ProgressZone = "high" | "medium" | "low";

/** 구간별 진행 색 (UI_GUIDE 데이터 색상). */
export const PROGRESS_COLORS: Record<ProgressZone, string> = {
  high: "#22C55E",
  medium: "#F59E0B",
  low: "#EF4444",
};

/** value(0~100)를 수리 가능성 구간으로 판정한다 (순수 함수). */
export function getProgressZone(value: number): ProgressZone {
  if (value >= PROGRESS_THRESHOLDS.high) return "high";
  if (value >= PROGRESS_THRESHOLDS.medium) return "medium";
  return "low";
}

export interface ProgressCircleProps {
  /** 진행 값 0~100 */
  value: number;
  /** 지름(px). 기본 180 */
  size?: number;
  /** 중앙 % 아래에 표시할 라벨 */
  label?: string;
}

const STROKE_WIDTH = 12;

/**
 * 수리 가능성 원형 그래프 (프레젠테이션 전용).
 * SVG 두 겹(트랙 + 진행), stroke-linecap round, dashoffset 트랜지션 0.8s.
 */
export function ProgressCircle({
  value,
  size = 180,
  label,
}: ProgressCircleProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const rounded = Math.round(clamped);
  const zone = getProgressZone(clamped);
  const color = PROGRESS_COLORS[zone];

  const radius = (size - STROKE_WIDTH) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashoffset = circumference * (1 - clamped / 100);
  const center = size / 2;

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={`수리 가능성 ${rounded}%`}
      >
        {/* 트랙 */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="#E5E7EB"
          strokeWidth={STROKE_WIDTH}
        />
        {/* 진행 */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={STROKE_WIDTH}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashoffset}
          transform={`rotate(-90 ${center} ${center})`}
          style={{ transition: "stroke-dashoffset 0.8s ease-out" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-bold text-neutral-900">{rounded}%</span>
        {label ? (
          <span className="mt-1 text-sm text-neutral-500">{label}</span>
        ) : null}
      </div>
    </div>
  );
}

export default ProgressCircle;
