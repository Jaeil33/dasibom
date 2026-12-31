import type { ClarifyingQuestion } from "../../types";
import { Card, SectionTitle } from "../ui";

export interface ClarifyingQuestionsProps {
  /** getClarifyingQuestions 가 산출한 추가 질문 목록 */
  questions: ClarifyingQuestion[];
  /** 수집된 답변 (questionId → optionId) */
  answers: Record<string, string>;
  /** 답변 선택 시 호출 */
  onAnswer: (questionId: string, optionId: string) => void;
}

/**
 * 추가 질문 UI (프레젠테이션 전용).
 * 사진만으로 애매할 때(저confidence·카테고리 불명) 던지는 질문을 보여주고 답을 수집한다.
 * 질문이 없으면 아무것도 렌더하지 않는다.
 */
export function ClarifyingQuestions({
  questions,
  answers,
  onAnswer,
}: ClarifyingQuestionsProps) {
  if (questions.length === 0) return null;

  return (
    <Card>
      <SectionTitle description="사진만으로 애매한 부분을 확인하기 위한 질문이에요.">
        몇 가지만 확인할게요
      </SectionTitle>

      <div className="mt-4 space-y-5">
        {questions.map((q) => (
          <div key={q.id}>
            <p className="text-sm font-medium text-neutral-900">{q.question}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {q.options.map((opt) => {
                const selected = answers[q.id] === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onAnswer(q.id, opt.id)}
                    className={[
                      "min-h-[44px] rounded-xl border px-4 py-2 text-sm transition-colors",
                      selected
                        ? "border-[#16A34A] bg-[#ECFDF3] font-semibold text-[#15803D]"
                        : "border-neutral-200 bg-white text-neutral-700 active:bg-neutral-50",
                    ].join(" ")}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

export default ClarifyingQuestions;
