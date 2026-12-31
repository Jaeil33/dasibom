import type { HTMLAttributes } from "react";

export type CardProps = HTMLAttributes<HTMLDivElement>;

/**
 * 공용 카드 컨테이너 (프레젠테이션 전용).
 * UI_GUIDE: rounded-2xl bg-white border border-neutral-200 p-5 shadow-sm.
 */
export function Card({ className = "", children, ...rest }: CardProps) {
  const classes = [
    "rounded-2xl bg-white border border-neutral-200 p-5 shadow-sm",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classes} {...rest}>
      {children}
    </div>
  );
}

export default Card;
