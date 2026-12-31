import { describe, expect, it } from "vitest";
import { formatKRW, formatCostRange, formatPercent } from "./format";

describe("formatKRW", () => {
  it("천단위 콤마와 원 단위를 붙인다", () => {
    expect(formatKRW(10000)).toBe("10,000원");
  });

  it("0원도 올바르게 포맷한다", () => {
    expect(formatKRW(0)).toBe("0원");
  });

  it("백만 단위도 콤마를 넣는다", () => {
    expect(formatKRW(1234567)).toBe("1,234,567원");
  });
});

describe("formatCostRange", () => {
  it("min~max원 형식으로 포맷한다", () => {
    expect(
      formatCostRange({ min: 10000, max: 30000, currency: "KRW" }),
    ).toBe("10,000~30,000원");
  });

  it("min과 max가 같으면 단일 금액으로 표기한다", () => {
    expect(
      formatCostRange({ min: 20000, max: 20000, currency: "KRW" }),
    ).toBe("20,000원");
  });
});

describe("formatPercent", () => {
  it("정수 % 로 표기한다", () => {
    expect(formatPercent(85)).toBe("85%");
  });

  it("소수는 반올림한다", () => {
    expect(formatPercent(84.6)).toBe("85%");
  });
});
