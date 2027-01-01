// Hooks
import { useState, type ReactNode } from "react";

type UserPhotoProps = { src?: string; fallback: ReactNode };

// Shows the fallback when the user has no photo or its file is missing.
export const UserPhoto = ({ src, fallback }: UserPhotoProps) => {
  const [missingSrc, setMissingSrc] = useState<string>();

  if (!src || src === missingSrc) return fallback;

  return (
    <img
      src={src}
      alt=""
      onError={() => setMissingSrc(src)}
      className="w-full h-full object-cover"
    />
  );
};
