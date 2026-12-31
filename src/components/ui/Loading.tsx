export interface LoadingProps {
  /** 스피너 아래 안내 문구 */
  message?: string;
  /** 스피너 지름(px). 기본 40 */
  size?: number;
}

/**
 * AI 분석 중 로딩 표시 (프레젠테이션 전용).
 * UI_GUIDE 허용: 로딩 스피너 회전 애니메이션만 사용.
 */
export function Loading({ message, size = 40 }: LoadingProps) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-3 py-6"
      role="status"
      aria-live="polite"
    >
      <svg
        className="animate-spin text-[#16A34A]"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="12"
          cy="12"
          r="10"
          stroke="#E5E7EB"
          strokeWidth="3"
        />
        <path
          d="M22 12a10 10 0 0 0-10-10"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
      {message ? (
        <p className="text-sm text-neutral-700 leading-relaxed">{message}</p>
      ) : null}
    </div>
  );
}

export default Loading;
