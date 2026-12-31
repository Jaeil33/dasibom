import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import App from "./App";

// 테스트에서 실제 MobileNet/TensorFlow.js 를 로드하지 않는다 (무겁고 CI 불안정).
// 데모 경로(recognizeDemo)로 전체 플로우를 검증하므로 서비스는 모킹한다.
vi.mock("./services/recognition", () => ({
  classifyImage: vi.fn(),
  mapLabelToCategory: vi.fn(),
}));

describe("App", () => {
  it("renders the 다시봄 title", () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: "다시봄" })).toBeInTheDocument();
  });

  it("데모 샘플 선택 → 증상 선택 → 진단 결과까지 전체 플로우가 동작한다", async () => {
    render(<App />);

    // idle: 데모 샘플 선택 (화면이 깨진 스마트폰)
    fireEvent.click(
      screen.getByRole("button", { name: /화면이 깨진 스마트폰/ }),
    );

    // symptom: 스마트폰 증상 체크박스가 노출된다
    const symptom = await screen.findByRole("checkbox", { name: "화면이 깨짐" });
    fireEvent.click(symptom);

    // 진단하기
    fireEvent.click(screen.getByRole("button", { name: "진단하기" }));

    // result: 수리 가능성(%) + 추정치 고지가 보인다
    const gauge = await screen.findByRole("img", {
      name: /수리 가능성 \d+%/,
    });
    expect(gauge).toBeInTheDocument();
    expect(screen.getByText(/추정치입니다/)).toBeInTheDocument();

    // 다시 진단하기 → idle 로 복귀
    fireEvent.click(screen.getByRole("button", { name: "다시 진단하기" }));
    expect(
      screen.getByRole("button", { name: /화면이 깨진 스마트폰/ }),
    ).toBeInTheDocument();
  });
});
