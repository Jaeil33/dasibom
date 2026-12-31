import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CaptureInput } from "./CaptureInput";
import { demoSamples } from "../../data/demoSamples";

describe("CaptureInput", () => {
  it("데모 샘플 클릭 시 onDemoSelected가 해당 샘플로 호출된다", () => {
    const onDemoSelected = vi.fn();
    render(
      <CaptureInput onImageSelected={vi.fn()} onDemoSelected={onDemoSelected} />,
    );

    const sample = demoSamples[0];
    fireEvent.click(
      screen.getByRole("button", { name: new RegExp(sample.title) }),
    );

    expect(onDemoSelected).toHaveBeenCalledTimes(1);
    expect(onDemoSelected).toHaveBeenCalledWith(sample);
  });

  it("모든 데모 샘플을 썸네일 목록으로 보여준다", () => {
    render(<CaptureInput onImageSelected={vi.fn()} onDemoSelected={vi.fn()} />);
    for (const sample of demoSamples) {
      expect(
        screen.getByRole("button", { name: new RegExp(sample.title) }),
      ).toBeInTheDocument();
    }
  });

  it("accept='image/*' 파일 input이 존재한다", () => {
    const { container } = render(
      <CaptureInput onImageSelected={vi.fn()} onDemoSelected={vi.fn()} />,
    );
    const inputs = container.querySelectorAll('input[type="file"]');
    expect(inputs.length).toBeGreaterThan(0);
    inputs.forEach((input) => {
      expect(input.getAttribute("accept")).toBe("image/*");
    });
  });

  it("카메라 input은 capture='environment'로 후면 카메라를 유도한다", () => {
    const { container } = render(
      <CaptureInput onImageSelected={vi.fn()} onDemoSelected={vi.fn()} />,
    );
    const camera = container.querySelector("input[capture]");
    expect(camera?.getAttribute("capture")).toBe("environment");
    expect(camera?.getAttribute("accept")).toBe("image/*");
  });
});
