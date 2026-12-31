import { useRef } from "react";
import type { ChangeEvent } from "react";
import { Button, Card, SectionTitle } from "../ui";
import { demoSamples } from "../../data/demoSamples";
import type { DemoSample } from "../../types";

export interface CaptureInputProps {
  /** 촬영/업로드 이미지가 준비되면 호출. previewUrl 은 로컬 ObjectURL. */
  onImageSelected: (payload: {
    element: HTMLImageElement;
    previewUrl: string;
  }) => void;
  /** 데모 샘플 선택 시 호출. */
  onDemoSelected: (sample: DemoSample) => void;
}

/**
 * 로컬 파일을 HTMLImageElement 로 읽는다.
 * CRITICAL: `URL.createObjectURL` 로 만든 로컬 ObjectURL 만 사용한다.
 * 이미지는 어떤 경우에도 네트워크로 업로드하지 않는다 (기기 외부 반출 금지).
 * decode() 로 디코딩 완료를 보장하고, 미지원 시 onload 로 폴백한다.
 */
async function loadImageFromFile(file: File): Promise<{
  element: HTMLImageElement;
  previewUrl: string;
}> {
  const previewUrl = URL.createObjectURL(file);
  const element = new Image();
  element.src = previewUrl;

  if (typeof element.decode === "function") {
    try {
      await element.decode();
      return { element, previewUrl };
    } catch {
      // decode 실패 시 onload 폴백으로 넘어간다.
    }
  }

  await new Promise<void>((resolve, reject) => {
    if (element.complete && element.naturalWidth > 0) {
      resolve();
      return;
    }
    element.onload = () => resolve();
    element.onerror = () => reject(new Error("이미지를 불러오지 못했습니다."));
  });

  return { element, previewUrl };
}

/**
 * 사진 입력 컴포넌트.
 * 카메라 촬영 · 파일 업로드 · 데모 샘플 선택을 수집해 콜백으로 넘긴다.
 * 로딩/진단 로직은 담지 않는다 (입력 수집만).
 */
export function CaptureInput({
  onImageSelected,
  onDemoSelected,
}: CaptureInputProps) {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    // 같은 파일을 다시 선택해도 change 가 발생하도록 값을 비운다.
    e.target.value = "";
    if (!file) return;
    void loadImageFromFile(file).then(onImageSelected);
  }

  return (
    <div className="space-y-4">
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        onChange={handleFileChange}
        data-testid="camera-input"
      />
      <input
        ref={uploadInputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={handleFileChange}
        data-testid="upload-input"
      />

      <Card>
        <SectionTitle description="사진은 기기 안에서만 분석되며 외부로 전송되지 않습니다.">
          고장 난 물건을 촬영하세요
        </SectionTitle>
        <div className="mt-4 space-y-3">
          <Button
            fullWidth
            onClick={() => cameraInputRef.current?.click()}
          >
            카메라로 촬영
          </Button>
          <Button
            variant="secondary"
            fullWidth
            onClick={() => uploadInputRef.current?.click()}
          >
            사진 업로드
          </Button>
        </div>
      </Card>

      <Card>
        <SectionTitle description="카메라 없이도 전체 진단 흐름을 체험할 수 있어요.">
          데모 샘플로 둘러보기
        </SectionTitle>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {demoSamples.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => onDemoSelected(sample)}
              className="flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white text-left transition-colors active:bg-[#ECFDF3] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] focus-visible:ring-offset-2"
            >
              <img
                src={sample.imageUrl}
                alt=""
                className="aspect-square w-full object-cover"
              />
              <span className="px-3 py-2 text-sm font-medium text-neutral-700">
                {sample.title}
              </span>
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}

export default CaptureInput;
