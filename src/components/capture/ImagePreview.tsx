import { Button, Card } from "../ui";

export interface ImagePreviewProps {
  /** 로컬 ObjectURL/DataURL 미리보기 주소 (네트워크 업로드 없음). */
  previewUrl: string;
  /** 접근성 대체 텍스트. */
  alt?: string;
  /** "다시 선택" 액션. */
  onReset: () => void;
}

/**
 * 선택된 이미지 미리보기 + "다시 선택" 액션 (프레젠테이션 전용).
 * 이미지는 로컬 주소에서만 렌더하며 외부로 전송하지 않는다.
 */
export function ImagePreview({
  previewUrl,
  alt = "선택한 사진 미리보기",
  onReset,
}: ImagePreviewProps) {
  return (
    <Card>
      <img
        src={previewUrl}
        alt={alt}
        className="max-h-72 w-full rounded-xl object-cover"
      />
      <Button
        variant="secondary"
        fullWidth
        className="mt-4"
        onClick={onReset}
      >
        다시 선택
      </Button>
    </Card>
  );
}

export default ImagePreview;
