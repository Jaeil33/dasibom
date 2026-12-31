import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ClarifyingQuestions } from "./ClarifyingQuestions";
import type { ClarifyingQuestion } from "../../types";

const QUESTIONS: ClarifyingQuestion[] = [
  {
    id: "confirm-category",
    question: '이 물건이 "선풍기"가 맞나요?',
    options: [
      { id: "yes", label: "네, 맞아요" },
      { id: "no", label: "아니요, 다른 물건이에요" },
    ],
  },
];

describe("ClarifyingQuestions", () => {
  it("질문이 없으면 아무것도 렌더하지 않는다", () => {
    const { container } = render(
      <ClarifyingQuestions questions={[]} answers={{}} onAnswer={vi.fn()} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("질문과 옵션을 렌더한다", () => {
    render(
      <ClarifyingQuestions questions={QUESTIONS} answers={{}} onAnswer={vi.fn()} />,
    );
    expect(screen.getByText(/맞나요/)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "네, 맞아요" }),
    ).toBeInTheDocument();
  });

  it("옵션 클릭 시 onAnswer가 (questionId, optionId)로 호출된다", () => {
    const onAnswer = vi.fn();
    render(
      <ClarifyingQuestions
        questions={QUESTIONS}
        answers={{}}
        onAnswer={onAnswer}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "네, 맞아요" }));
    expect(onAnswer).toHaveBeenCalledWith("confirm-category", "yes");
  });

  it("선택된 답은 aria-pressed=true로 표시된다", () => {
    render(
      <ClarifyingQuestions
        questions={QUESTIONS}
        answers={{ "confirm-category": "yes" }}
        onAnswer={vi.fn()}
      />,
    );
    expect(
      screen.getByRole("button", { name: "네, 맞아요" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByRole("button", { name: "아니요, 다른 물건이에요" }),
    ).toHaveAttribute("aria-pressed", "false");
  });
});
