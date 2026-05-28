import { Plant01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import ImageKitIoTag from "@/components/shared/ImageKitIoTag";

export default function ProductImage({
  src,
  alt,
  className,
}: {
  src: string | null;
  alt: string;
  className?: string;
}) {
  if (!src) {
    return (
      <div className={`grid place-content-center bg-muted text-primary ${className ?? ""}`}>
        <HugeiconsIcon icon={Plant01Icon} size={24} />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-muted ${className ?? ""}`}>
      <ImageKitIoTag src={src} alt={alt} fill className="object-cover" />
    </div>
  );
}
