import type { ComponentProps } from "react";
import { imgSrcSet } from "@/lib/images";

type Props = ComponentProps<"img"> & {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Above the fold: load eagerly at high priority. */
  priority?: boolean;
};

/** `<img>` with resized WebP sources for the PNGs covered by src/lib/images.ts. */
export default function Img({ src, alt, priority = false, ...rest }: Props) {
  return (
    <img
      src={src}
      srcSet={imgSrcSet(src)}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      {...rest}
    />
  );
}
