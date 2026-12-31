import type { ChangeEvent } from "react";
import type { ItemCategory } from "../../types";
import { Button, Card, SectionTitle } from "../ui";
import { getSymptomsForCategory } from "../../data/repairRules";

export interface SymptomInputProps {
  /** 인식된 물건 카테고리 (증상 목록 조회에 사용) */
  category: ItemCategory;
  /** 현재 선택된 증상 id 목록 */
  selectedIds: string[];
  /** 선택 변경 시 호출 (토글된 전체 id 배열) */
  onChange: (ids: string[]) => void;
  /** 자유 입력 텍스트 (선택) */
  freeText?: string;
  /** 자유 입력 변경 시 호출 */
  onFreeTextChange?: (text: string) => void;
  /** "진단하기" 트리거 */
  onSubmit: () => void;
}

/**
 * 증상 선택 입력 (프레젠테이션 전용).
 * 카테고리에 해당하는 증상을 체크박스로 고르게 하고, 자유 입력도 받는다.
 * 진단 계산은 하지 않는다 — 선택 결과를 콜백으로 넘기고 "진단하기"를 트리거한다.
 */
export function SymptomInput({
  category,
  selectedIds,
  onChange,
  freeText = "",
  onFreeTextChange,
  onSubmit,
}: SymptomInputProps) {
  const symptoms = getSymptomsForCategory(category);

  function toggle(id: string) {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((x) => x !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <SectionTitle description="해당하는 증상을 모두 선택해 주세요.">
          어떤 증상이 있나요?
        </SectionTitle>

        {symptoms.length > 0 ? (
          <ul className="mt-4 space-y-2">
            {symptoms.map((s) => {
              const checked = selectedIds.includes(s.id);
              return (
                <li key={s.id}>
                  <label
                    className={[
                      "flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition-colors",
                      checked
                        ? "border-[#16A34A] bg-[#ECFDF3]"
                        : "border-neutral-200 bg-white active:bg-neutral-50",
                    ].join(" ")}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggle(s.id)}
                      className="h-5 w-5 flex-none accent-[#16A34A]"
                    />
                    <span className="text-sm text-neutral-700">{s.label}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-neutral-700 leading-relaxed">
            이 물건의 증상 목록을 자동으로 찾지 못했어요. 아래에 증상을 직접 적어
            주세요.
          </p>
        )}

        <div className="mt-4">
          <label
            htmlFor="symptom-free-text"
            className="text-sm font-medium text-neutral-700"
          >
            증상 직접 입력 (선택)
          </label>
          <textarea
            id="symptom-free-text"
            value={freeText}
            onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
              onFreeTextChange?.(e.target.value)
            }
            placeholder="예: 전원을 켜면 소리는 나는데 화면이 안 나와요"
            rows={3}
            className="mt-2 w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-700 focus:border-[#16A34A] focus:outline-none"
          />
        </div>
      </Card>

      <Button fullWidth onClick={onSubmit}>
        진단하기
      </Button>
    </div>
  );
}

export default SymptomInput;
