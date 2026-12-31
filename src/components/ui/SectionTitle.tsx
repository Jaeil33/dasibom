import type { HTMLAttributes } from "react";

export interface SectionTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  /** 제목 아래 보조 설명 (선택) */
  description?: string;
}

/**
 * 카드/섹션 제목 타이포 표준화 (프레젠테이션 전용).
 * UI_GUIDE: text-base font-semibold text-neutral-900.
 */
export function SectionTitle({
  description,
  className = "",
  children,
  ...rest
}: SectionTitleProps) {
  return (
    <div>
      <h2
        className={["text-base font-semibold text-neutral-900", className]
          .filter(Boolean)
          .join(" ")}
        {...rest}
      >
        {children}
      </h2>
      {description ? (
        <p className="mt-1 text-sm text-neutral-700 leading-relaxed">
          {description}
        </p>
      ) : null}
    </div>
  );
}

export default SectionTitle;
