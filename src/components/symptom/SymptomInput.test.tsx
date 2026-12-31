import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SymptomInput } from "./SymptomInput";

describe("SymptomInput", () => {
  it("카테고리에 해당하는 증상을 체크박스로 보여준다", () => {
    render(
      <SymptomInput
        category="fan"
        selectedIds={[]}
        onChange={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );
    expect(
      screen.getByRole("checkbox", { name: "날개가 안 돌아감" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("checkbox", { name: "바람이 약함" }),
    ).toBeInTheDocument();
  });

  it("증상 체크 시 onChange가 토글된 id 배열로 호출된다", () => {
    const onChange = vi.fn();
    render(
      <SymptomInput
        category="fan"
        selectedIds={[]}
        onChange={onChange}
        onSubmit={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("checkbox", { name: "날개가 안 돌아감" }));
    expect(onChange).toHaveBeenCalledWith(["fan-no-spin"]);
  });

  it("이미 선택된 증상을 다시 클릭하면 배열에서 제거된다", () => {
    const onChange = vi.fn();
    render(
      <SymptomInput
        category="fan"
        selectedIds={["fan-no-spin"]}
        onChange={onChange}
        onSubmit={vi.fn()}
      />,
    );
    const checkbox = screen.getByRole("checkbox", { name: "날개가 안 돌아감" });
    expect(checkbox).toBeChecked();
    fireEvent.click(checkbox);
    expect(onChange).toHaveBeenCalledWith([]);
  });

  it("진단하기 버튼 클릭 시 onSubmit이 호출된다", () => {
    const onSubmit = vi.fn();
    render(
      <SymptomInput
        category="fan"
        selectedIds={["fan-no-spin"]}
        onChange={vi.fn()}
        onSubmit={onSubmit}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "진단하기" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("unknown 카테고리는 증상 체크박스 없이 자유 입력을 제공한다", () => {
    render(
      <SymptomInput
        category="unknown"
        selectedIds={[]}
        onChange={vi.fn()}
        freeText=""
        onFreeTextChange={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );
    expect(screen.queryAllByRole("checkbox")).toHaveLength(0);
    expect(screen.getByLabelText(/직접 입력/)).toBeInTheDocument();
  });

  it("자유 입력 변경 시 onFreeTextChange가 호출된다", () => {
    const onFreeTextChange = vi.fn();
    render(
      <SymptomInput
        category="fan"
        selectedIds={[]}
        onChange={vi.fn()}
        freeText=""
        onFreeTextChange={onFreeTextChange}
        onSubmit={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByLabelText(/직접 입력/), {
      target: { value: "덜컹거려요" },
    });
    expect(onFreeTextChange).toHaveBeenCalledWith("덜컹거려요");
  });
});
