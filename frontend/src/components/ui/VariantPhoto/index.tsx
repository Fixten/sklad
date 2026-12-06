import { useEffect, useRef } from "react";

import { useVariantPhoto } from "@/features/Variant/useVariant";

interface Props {
  variantId: number;
  hasPhoto: boolean;
  className?: string;
}

export default function VariantPhoto(props: Props) {
  const photo = useVariantPhoto(props.variantId, props.hasPhoto);
  const image = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!photo.data || !image.current) return;
    const objectUrl = URL.createObjectURL(photo.data);
    image.current.src = objectUrl;
    return () => URL.revokeObjectURL(objectUrl);
  }, [photo.data]);

  if (!props.hasPhoto) return null;

  return (
    <img
      ref={image}
      alt="Фото варианта"
      className={props.className ?? "h-24 w-24 rounded-md object-cover"}
    />
  );
}
