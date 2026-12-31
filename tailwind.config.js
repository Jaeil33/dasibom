/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // 배경
        page: "#F6FAF7", // 페이지 배경 (화이트-그린 틴트)
        card: "#FFFFFF", // 카드 배경
        // 브랜드/주요 (그린)
        brand: {
          DEFAULT: "#16A34A", // green-600
          active: "#15803D", // green-700 (active)
          soft: "#ECFDF3", // secondary 버튼 배경
          softText: "#15803D",
        },
        // 수리 가능성 구간 색상
        repair: {
          high: "#22C55E", // 가능성 높음
          medium: "#F59E0B", // 가능성 보통
          low: "#EF4444", // 가능성 낮음
        },
      },
    },
  },
  plugins: [],
};
