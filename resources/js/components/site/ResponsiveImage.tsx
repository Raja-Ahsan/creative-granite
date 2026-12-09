import { defaultAlt, webpSibling } from "@/utils/responsiveImage";
import type { ImgHTMLAttributes } from "react";

type ResponsiveImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt" | "srcSet" | "sizes"> & {
  src: string;
  alt?: string;
  sizes?: string;
  fallbackAlt?: string;
  decorative?: boolean;
  width?: number;
  height?: number;
};

/**
 * Serves a WebP sibling when the source is JPEG/PNG.
 * Does not invent width variants in srcset (missing -Nw files break the image in browsers).
 */
export function ResponsiveImage({
  src,
  alt,
  sizes = "(max-width: 768px) 100vw, 50vw",
  fallbackAlt = "Creative Granite & Design",
  decorative = false,
  className,
  loading = "lazy",
  decoding = "async",
  width,
  height,
  ...rest
}: ResponsiveImageProps) {
  const resolvedSrc = (src || "").trim();
  if (!resolvedSrc) {
    return null;
  }

  const resolvedAlt = decorative ? "" : defaultAlt(alt, fallbackAlt);
  const webpSrc = webpSibling(resolvedSrc);

  return (
    <picture className="contents">
      {webpSrc && <source type="image/webp" srcSet={webpSrc} sizes={sizes} />}
      <img
        src={resolvedSrc}
        sizes={sizes}
        alt={resolvedAlt}
        className={className}
        loading={loading}
        decoding={decoding}
        width={width}
        height={height}
        {...rest}
      />
    </picture>
  );
}
