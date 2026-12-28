// Hooks
import { useState, type ComponentProps } from "react";

// Icons
import { Image as ImageIcon } from "lucide-react";

type ProductImageProps = ComponentProps<"img"> & {
  alt: string;
  iconSize?: number;
};

// Shows an icon when the product has no picture or its file is missing.
export const ProductImage = ({
  src,
  alt,
  iconSize = 20,
  ...props
}: ProductImageProps) => {
  const [missingSrc, setMissingSrc] = useState<string>();

  if (!src || src === missingSrc)
    return (
      <span
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        className="size-full flex items-center justify-center text-slate-500"
      >
        <ImageIcon size={iconSize} aria-hidden />
      </span>
    );

  return (
    <img src={src} alt={alt} onError={() => setMissingSrc(src)} {...props} />
  );
};
