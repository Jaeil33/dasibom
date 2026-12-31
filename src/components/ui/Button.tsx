import type { ButtonHTMLAttributes } from "react";

/** 버튼 시각 변형. UI_GUIDE 버튼 스타일을 따른다. */
export type ButtonVariant = "primary" | "secondary" | "text";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** 시각 변형 (기본: primary) */
  variant?: ButtonVariant;
  /** 가로 전체 폭으로 확장 */
  fullWidth?: boolean;
}

/** 최소 터치 높이(48px) 확보 + 공통 레이아웃. hover 대신 active 우선. */
const BASE =
  "inline-flex items-center justify-center min-h-[48px] font-semibold " +
  "transition-colors disabled:opacity-50 disabled:pointer-events-none " +
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] focus-visible:ring-offset-2";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "rounded-xl bg-[#16A34A] text-white py-3.5 px-5 active:bg-[#15803D]",
  secondary:
    "rounded-xl bg-[#ECFDF3] text-[#15803D] py-3.5 px-5 active:bg-[#D1FADF]",
  text: "text-neutral-500 active:text-neutral-700",
};

/**
 * 공용 버튼 (프레젠테이션 전용).
 * 그린 primary / 소프트그린 secondary / 텍스트 변형.
 */
export function Button({
  variant = "primary",
  fullWidth = false,
  className = "",
  type = "button",
  children,
  ...rest
}: ButtonProps) {
  const classes = [
    BASE,
    VARIANT_CLASSES[variant],
    fullWidth ? "w-full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  );
}

export default Button;
