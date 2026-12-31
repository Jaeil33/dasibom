import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./Button";

describe("Button", () => {
  it("children을 렌더한다", () => {
    render(<Button>진단 시작</Button>);
    expect(
      screen.getByRole("button", { name: "진단 시작" }),
    ).toBeInTheDocument();
  });

  it("클릭 시 onClick이 호출된다", () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>확인</Button>);
    fireEvent.click(screen.getByRole("button", { name: "확인" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("variant에 따라 클래스가 달라진다", () => {
    const { rerender } = render(<Button variant="primary">x</Button>);
    const primaryClass = screen.getByRole("button").className;
    rerender(<Button variant="secondary">x</Button>);
    const secondaryClass = screen.getByRole("button").className;
    expect(primaryClass).not.toBe(secondaryClass);
    expect(primaryClass).toContain("#16A34A");
    expect(secondaryClass).toContain("#ECFDF3");
  });

  it("fullWidth 시 w-full 클래스를 적용한다", () => {
    render(<Button fullWidth>x</Button>);
    expect(screen.getByRole("button").className).toContain("w-full");
  });

  it("disabled 상태에서는 onClick이 호출되지 않는다", () => {
    const onClick = vi.fn();
    render(
      <Button onClick={onClick} disabled>
        x
      </Button>,
    );
    fireEvent.click(screen.getByRole("button"));
    expect(onClick).not.toHaveBeenCalled();
  });
});
