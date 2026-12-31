import type { HTMLAttributes } from "react";

/** 배지 색조. */
export type BadgeTone = "neutral" | "green" | "amber" | "red";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** 색조 (기본: neutral) */
  tone?: BadgeTone;
}

/** 색조별 배경·텍스트 (UI_GUIDE 토큰 기반, 보라/인디고 미사용). */
const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-neutral-100 text-neutral-700",
  green: "bg-[#ECFDF3] text-[#15803D]",
  amber: "bg-amber-100 text-amber-700",
  red: "bg-red-100 text-red-700",
};

/**
 * 상태 표시용 소형 라벨 (프레젠테이션 전용).
 * 난이도 등 상태를 색조로 구분한다.
 */
export function Badge({
  tone = "neutral",
  className = "",
  children,
  ...rest
}: BadgeProps) {
  const classes = [
    "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
    TONE_CLASSES[tone],
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span className={classes} {...rest}>
      {children}
    </span>
  );
}

export default Badge;
