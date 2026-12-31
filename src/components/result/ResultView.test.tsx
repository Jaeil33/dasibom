import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ResultView } from "./ResultView";
import type { DiagnosisResult, RecognizedItem } from "../../types";

const item: RecognizedItem = {
  category: "smartphone",
  labelRaw: "cellular telephone",
  displayName: "스마트폰",
  confidence: 0.92,
};

const baseResult: DiagnosisResult = {
  productName: "스마트폰",
  likelyCauses: ["배터리 노후", "충전 포트 접촉 불량"],
  repairProbability: 85,
  estimatedCost: { min: 30000, max: 80000, currency: "KRW" },
  difficulty: "medium",
  tools: ["드라이버", "헤라"],
  repairMethod: ["전원을 끈다", "후면 커버를 분리한다", "배터리를 교체한다"],
  recommendation: "diy",
  isEstimate: true,
};

describe("ResultView", () => {
  it("제품명·원인·비용·난이도·도구·방법을 모두 렌더한다", () => {
    render(<ResultView result={baseResult} item={item} />);

    expect(screen.getByText("스마트폰")).toBeInTheDocument();
    for (const cause of baseResult.likelyCauses) {
      expect(screen.getByText(cause)).toBeInTheDocument();
    }
    expect(screen.getByText(/30,000~80,000원/)).toBeInTheDocument();
    expect(screen.getByText("보통")).toBeInTheDocument();
    for (const tool of baseResult.tools) {
      expect(screen.getByText(tool)).toBeInTheDocument();
    }
    for (const step of baseResult.repairMethod) {
      expect(screen.getByText(step)).toBeInTheDocument();
    }
  });

  it("수리 가능성을 NN% 로 표시한다", () => {
    render(<ResultView result={baseResult} item={item} />);
    expect(screen.getByText("85%")).toBeInTheDocument();
  });

  it("추정치 고지 문구를 반드시 노출한다 (CRITICAL)", () => {
    render(<ResultView result={baseResult} item={item} />);
    expect(screen.getByText(/추정치/)).toBeInTheDocument();
  });

  it("recommendation이 diy면 직접 수리 안내를 보여준다", () => {
    render(<ResultView result={baseResult} item={item} />);
    expect(screen.getByText("직접 수리 추천")).toBeInTheDocument();
    expect(screen.queryByText("전문가 수리 권장")).not.toBeInTheDocument();
  });

  it("recommendation이 professional이면 전문가 수리 안내를 보여준다", () => {
    render(
      <ResultView
        result={{ ...baseResult, recommendation: "professional" }}
        item={item}
      />,
    );
    expect(screen.getByText("전문가 수리 권장")).toBeInTheDocument();
    expect(screen.queryByText("직접 수리 추천")).not.toBeInTheDocument();
  });

  it("다시 진단하기 클릭 시 onRestart가 호출된다", () => {
    const onRestart = vi.fn();
    render(<ResultView result={baseResult} item={item} onRestart={onRestart} />);
    fireEvent.click(screen.getByRole("button", { name: /다시 진단하기/ }));
    expect(onRestart).toHaveBeenCalledTimes(1);
  });
});
