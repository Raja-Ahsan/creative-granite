import {
  buildSrcSet,
  defaultAlt,
  loadImageVariantManifest,
  lookupVariantMeta,
  webpSibling,
} from "@/utils/responsiveImage";
import { useEffect, useState, type ImgHTMLAttributes } from "react";

type ResponsiveImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt" | "srcSet" | "sizes"> & {
  src: string;
  alt?: string;
  sizes?: string;
  fallbackAlt?: string;
  decorative?: boolean;
  width?: number;
  height?: number;
  /** Optional precomputed srcset — only include URLs that exist. */
  srcSet?: string;
  webpSrcSet?: string;
};

function isSizedDerivative(src: string): boolean {
  return /-\d+w\.(jpe?g|png|webp)(\?.*)?$/i.test(src);
}

/**
 * Serves WebP when available. Adds responsive srcset only for variants listed in
 * /image-variants.json (written by `php artisan images:optimize`) — never invents missing -Nw files.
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
  srcSet: srcSetProp,
  webpSrcSet: webpSrcSetProp,
  style,
  ...rest
}: ResponsiveImageProps) {
  const resolvedSrc = (src || "").trim();
  const sized = isSizedDerivative(resolvedSrc);
  const [srcSet, setSrcSet] = useState<string | undefined>(srcSetProp);
  const [webpSrcSet, setWebpSrcSet] = useState<string | undefined>(webpSrcSetProp);
  const [intrinsicWidth, setIntrinsicWidth] = useState<number | undefined>(width);
  const [intrinsicHeight, setIntrinsicHeight] = useState<number | undefined>(height);

  useEffect(() => {
    setSrcSet(srcSetProp);
    setWebpSrcSet(webpSrcSetProp);
    setIntrinsicWidth(width);
    setIntrinsicHeight(height);
  }, [srcSetProp, webpSrcSetProp, width, height, resolvedSrc]);

  useEffect(() => {
    // Sized delivery URLs (e.g. hero -800w.webp) should not invent nested srcsets.
    if (!resolvedSrc || srcSetProp || sized) {
      return;
    }

    let cancelled = false;
    loadImageVariantManifest().then((manifest) => {
      if (cancelled) return;
      const meta = lookupVariantMeta(resolvedSrc, manifest);
      if (!meta?.widths?.length) return;
      setSrcSet(buildSrcSet(resolvedSrc, meta.widths, false));
      setWebpSrcSet(buildSrcSet(resolvedSrc, meta.widths, true));
      if (!width && meta.width) setIntrinsicWidth(meta.width);
      if (!height && meta.height) setIntrinsicHeight(meta.height);
    });

    return () => {
      cancelled = true;
    };
  }, [resolvedSrc, srcSetProp, width, height, sized]);

  if (!resolvedSrc) {
    return null;
  }

  const resolvedAlt = decorative ? "" : defaultAlt(alt, fallbackAlt);
  const webpSrc = sized ? null : webpSibling(resolvedSrc);

  return (
    <picture className="contents">
      {webpSrc && (
        <source type="image/webp" srcSet={webpSrcSet || webpSrc} sizes={sizes} />
      )}
      <img
        src={resolvedSrc}
        srcSet={sized ? undefined : srcSet}
        sizes={!sized && srcSet ? sizes : undefined}
        alt={resolvedAlt}
        className={className}
        loading={loading}
        decoding={decoding}
        width={intrinsicWidth}
        height={intrinsicHeight}
        style={style}
        {...rest}
      />
    </picture>
  );
}
