import { useReducer } from "react";
import type { DemoSample, DiagnosisResult, RecognizedItem } from "./types";
import { CaptureInput, ImagePreview } from "./components/capture";
import { ClarifyingQuestions, SymptomInput } from "./components/symptom";
import { ResultView } from "./components/result";
import { Card, Loading } from "./components/ui";
import { classifyImage } from "./services/recognition";
import { CATEGORY_DISPLAY_NAMES, toRecognizedItem } from "./lib/mapping";
import { recognizeDemo } from "./data/demoSamples";
import { getSymptomsForCategory } from "./data/repairRules";
import { getClarifyingQuestions } from "./lib/clarify";
import { diagnose } from "./lib/diagnose";

/** 진단 플로우 단계. */
type FlowStep = "idle" | "recognizing" | "symptom" | "diagnosing" | "result";

interface FlowState {
  step: FlowStep;
  /** 선택한 이미지의 로컬 미리보기 주소 (데모는 샘플 이미지 경로) */
  previewUrl: string | null;
  item: RecognizedItem | null;
  selectedSymptomIds: string[];
  freeText: string;
  answers: Record<string, string>;
  result: DiagnosisResult | null;
  /** 인식 실패 등 안내 메시지 (플로우는 폴백으로 계속 진행) */
  error: string | null;
}

const initialState: FlowState = {
  step: "idle",
  previewUrl: null,
  item: null,
  selectedSymptomIds: [],
  freeText: "",
  answers: {},
  result: null,
  error: null,
};

/** 인식 실패 시 쓰는 unknown 폴백 물건. */
const UNKNOWN_ITEM: RecognizedItem = {
  category: "unknown",
  labelRaw: "",
  displayName: CATEGORY_DISPLAY_NAMES.unknown,
  confidence: 0,
};

type Action =
  | { type: "RECOGNIZE_START"; previewUrl: string | null }
  | { type: "RECOGNIZE_SUCCESS"; item: RecognizedItem }
  | { type: "RECOGNIZE_ERROR"; item: RecognizedItem; message: string }
  | { type: "SET_SYMPTOMS"; ids: string[] }
  | { type: "SET_FREE_TEXT"; text: string }
  | { type: "ANSWER"; questionId: string; optionId: string }
  | { type: "DIAGNOSE_START" }
  | { type: "DIAGNOSE_SUCCESS"; result: DiagnosisResult }
  | { type: "RESTART" };

function reducer(state: FlowState, action: Action): FlowState {
  switch (action.type) {
    case "RECOGNIZE_START":
      // 새 인식을 시작하면 이전 진단 산출물을 모두 초기화한다.
      return { ...initialState, step: "recognizing", previewUrl: action.previewUrl };
    case "RECOGNIZE_SUCCESS":
      return { ...state, step: "symptom", item: action.item, error: null };
    case "RECOGNIZE_ERROR":
      return { ...state, step: "symptom", item: action.item, error: action.message };
    case "SET_SYMPTOMS":
      return { ...state, selectedSymptomIds: action.ids };
    case "SET_FREE_TEXT":
      return { ...state, freeText: action.text };
    case "ANSWER":
      return {
        ...state,
        answers: { ...state.answers, [action.questionId]: action.optionId },
      };
    case "DIAGNOSE_START":
      return { ...state, step: "diagnosing" };
    case "DIAGNOSE_SUCCESS":
      return { ...state, step: "result", result: action.result };
    case "RESTART":
      return initialState;
    default:
      return state;
  }
}

function App() {
  const [state, dispatch] = useReducer(reducer, initialState);

  /** 카메라/업로드 이미지 → 브라우저 내 추론(classifyImage). 실패해도 플로우를 죽이지 않는다. */
  function handleImageSelected(payload: {
    element: HTMLImageElement;
    previewUrl: string;
  }) {
    dispatch({ type: "RECOGNIZE_START", previewUrl: payload.previewUrl });
    classifyImage(payload.element)
      .then((predictions) =>
        dispatch({ type: "RECOGNIZE_SUCCESS", item: toRecognizedItem(predictions) }),
      )
      .catch(() =>
        dispatch({
          type: "RECOGNIZE_ERROR",
          item: UNKNOWN_ITEM,
          message:
            "사진 인식에 실패했어요. 증상을 직접 선택하거나 데모로 다시 시도해 주세요.",
        }),
      );
  }

  /** 데모 샘플 → 모델 로딩 없이 고정 라벨 매핑(recognizeDemo). */
  function handleDemoSelected(sample: DemoSample) {
    dispatch({ type: "RECOGNIZE_START", previewUrl: sample.imageUrl });
    // 마이크로태스크 경계를 둬 "인식 중" 로딩이 한 프레임 노출되도록 한다.
    Promise.resolve(recognizeDemo(sample)).then((item) =>
      dispatch({ type: "RECOGNIZE_SUCCESS", item }),
    );
  }

  /** 증상 + 추가 질문 답변 → 규칙 엔진(diagnose). */
  function handleDiagnose() {
    const item = state.item;
    if (!item) return;
    dispatch({ type: "DIAGNOSE_START" });

    // 추가 질문(main-symptom)의 답이 실제 증상이면 선택 증상에 합친다.
    const extra = state.answers["main-symptom"]
      ? [state.answers["main-symptom"]]
      : [];
    const symptomIds = Array.from(
      new Set([...state.selectedSymptomIds, ...extra]),
    );

    Promise.resolve(
      diagnose({ item, symptomIds, answers: state.answers }),
    ).then((result) => dispatch({ type: "DIAGNOSE_SUCCESS", result }));
  }

  function renderStep() {
    switch (state.step) {
      case "idle":
        return (
          <CaptureInput
            onImageSelected={handleImageSelected}
            onDemoSelected={handleDemoSelected}
          />
        );

      case "recognizing":
        return (
          <div className="space-y-4">
            {state.previewUrl ? (
              <ImagePreview
                previewUrl={state.previewUrl}
                onReset={() => dispatch({ type: "RESTART" })}
              />
            ) : null}
            <Card>
              <Loading message="물건을 인식하고 있어요..." />
            </Card>
          </div>
        );

      case "symptom": {
        const item = state.item;
        if (!item) return null;
        // 카테고리에 증상 목록이 있으면 SymptomInput 이 이미 제시하므로
        // 중복되는 main-symptom 질문은 제외한다 (unknown 등은 유지).
        const hasSymptomList = getSymptomsForCategory(item.category).length > 0;
        const clarifying = getClarifyingQuestions(
          item,
          state.selectedSymptomIds,
        ).filter((q) => !(q.id === "main-symptom" && hasSymptomList));

        return (
          <div className="space-y-4">
            {state.previewUrl ? (
              <ImagePreview
                previewUrl={state.previewUrl}
                onReset={() => dispatch({ type: "RESTART" })}
              />
            ) : null}

            {state.error ? (
              <Card className="border-amber-300 bg-amber-50">
                <p className="text-sm text-neutral-700 leading-relaxed">
                  {state.error}
                </p>
              </Card>
            ) : null}

            <ClarifyingQuestions
              questions={clarifying}
              answers={state.answers}
              onAnswer={(questionId, optionId) =>
                dispatch({ type: "ANSWER", questionId, optionId })
              }
            />

            <SymptomInput
              category={item.category}
              selectedIds={state.selectedSymptomIds}
              onChange={(ids) => dispatch({ type: "SET_SYMPTOMS", ids })}
              freeText={state.freeText}
              onFreeTextChange={(text) =>
                dispatch({ type: "SET_FREE_TEXT", text })
              }
              onSubmit={handleDiagnose}
            />
          </div>
        );
      }

      case "diagnosing":
        return (
          <Card>
            <Loading message="증상을 분석하고 있어요..." />
          </Card>
        );

      case "result":
        if (!state.result || !state.item) return null;
        return (
          <ResultView
            result={state.result}
            item={state.item}
            onRestart={() => dispatch({ type: "RESTART" })}
          />
        );

      default:
        return null;
    }
  }

  return (
    <main className="min-h-screen bg-page px-4 py-10">
      <div className="mx-auto max-w-md space-y-6">
        <header>
          <h1 className="text-2xl font-bold text-neutral-900">다시봄</h1>
          <p className="mt-2 text-sm text-neutral-700 leading-relaxed">
            사진 한 장으로 고장 난 물건의 수리 가능성을 진단해, 버리기 전에 고쳐
            쓰도록 돕습니다.
          </p>
        </header>

        {renderStep()}
      </div>
    </main>
  );
}

export default App;
