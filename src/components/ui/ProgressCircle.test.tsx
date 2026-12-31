import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  ProgressCircle,
  getProgressZone,
  PROGRESS_COLORS,
} from "./ProgressCircle";

describe("getProgressZone", () => {
  it("70 이상은 high", () => {
    expect(getProgressZone(70)).toBe("high");
    expect(getProgressZone(100)).toBe("high");
  });

  it("40~69는 medium", () => {
    expect(getProgressZone(40)).toBe("medium");
    expect(getProgressZone(69)).toBe("medium");
  });

  it("40 미만은 low", () => {
    expect(getProgressZone(39)).toBe("low");
    expect(getProgressZone(0)).toBe("low");
  });
});

describe("ProgressCircle", () => {
  it("value를 NN% 로 렌더한다", () => {
    render(<ProgressCircle value={82} label="수리 가능성" />);
    expect(screen.getByText("82%")).toBeInTheDocument();
    expect(screen.getByText("수리 가능성")).toBeInTheDocument();
  });

  it("value를 0~100으로 clamp 하고 정수로 반올림한다", () => {
    render(<ProgressCircle value={150} />);
    expect(screen.getByText("100%")).toBeInTheDocument();
  });

  it("구간에 맞는 진행 색을 적용한다 (높음=초록)", () => {
    const { container } = render(<ProgressCircle value={85} />);
    const circles = container.querySelectorAll("circle");
    // 두 번째 circle = 진행
    const progress = circles[1];
    expect(progress.getAttribute("stroke")).toBe(PROGRESS_COLORS.high);
  });

  it("낮은 구간은 빨강 색을 적용한다", () => {
    const { container } = render(<ProgressCircle value={20} />);
    const progress = container.querySelectorAll("circle")[1];
    expect(progress.getAttribute("stroke")).toBe(PROGRESS_COLORS.low);
  });
});
