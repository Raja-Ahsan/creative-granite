import {
  buildSrcSet,
  defaultAlt,
  loadImageVariantManifest,
  lookupVariantMeta,
} from "@/utils/responsiveImage";
import { useEffect, useState, type ImgHTMLAttributes, type SyntheticEvent } from "react";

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

/** Best-effort original when a sized/WebP delivery URL 404s on staging. */
function fallbackOriginalSrc(src: string): string {
  const withoutSize = src.replace(/-\d+w(?=\.(?:jpe?g|png|webp)(?:\?|$))/i, "");
  if (/\.webp(?:\?|$)/i.test(withoutSize)) {
    const asJpg = withoutSize.replace(/\.webp(?=\?|$)/i, ".jpg");
    const asPng = withoutSize.replace(/\.webp(?=\?|$)/i, ".png");
    // Prefer jpg for photos; callers still keep the failed src as last resort via img retry.
    return asJpg !== withoutSize ? asJpg : asPng;
  }
  return withoutSize;
}

/**
 * Serves WebP only when an explicit webpSrcSet is known (caller or verified manifest).
 * Never invents same-basename `.webp` URLs — staging often has originals without derivatives,
 * and a 404 WebP <source> breaks the whole <picture> instead of falling back to <img>.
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
  onError,
  ...rest
}: ResponsiveImageProps) {
  const resolvedSrc = (src || "").trim();
  const sized = isSizedDerivative(resolvedSrc);
  const [srcSet, setSrcSet] = useState<string | undefined>(srcSetProp);
  const [webpSrcSet, setWebpSrcSet] = useState<string | undefined>(webpSrcSetProp);
  const [intrinsicWidth, setIntrinsicWidth] = useState<number | undefined>(width);
  const [intrinsicHeight, setIntrinsicHeight] = useState<number | undefined>(height);
  const [useOriginalOnly, setUseOriginalOnly] = useState(false);
  const [fallbackSrc, setFallbackSrc] = useState<string | null>(null);

  useEffect(() => {
    setSrcSet(srcSetProp);
    setWebpSrcSet(webpSrcSetProp);
    setIntrinsicWidth(width);
    setIntrinsicHeight(height);
    setUseOriginalOnly(false);
    setFallbackSrc(null);
  }, [srcSetProp, webpSrcSetProp, width, height, resolvedSrc]);

  useEffect(() => {
    // Sized delivery URLs (e.g. hero -800w.webp) should not invent nested srcsets.
    if (!resolvedSrc || srcSetProp || sized || useOriginalOnly) {
      return;
    }

    let cancelled = false;
    loadImageVariantManifest().then((manifest) => {
      if (cancelled || useOriginalOnly) return;
      const meta = lookupVariantMeta(resolvedSrc, manifest);
      if (!meta?.widths?.length) return;
      // Only attach raster srcset from the original extension. WebP sources are applied
      // only when the caller already provided a known-good webpSrcSet — a stale manifest
      // listing widths does not prove -Nw.webp files exist on this host.
      setSrcSet(buildSrcSet(resolvedSrc, meta.widths, false));
      if (!width && meta.width) setIntrinsicWidth(meta.width);
      if (!height && meta.height) setIntrinsicHeight(meta.height);
    });

    return () => {
      cancelled = true;
    };
  }, [resolvedSrc, srcSetProp, width, height, sized, useOriginalOnly]);

  if (!resolvedSrc) {
    return null;
  }

  const resolvedAlt = decorative ? "" : defaultAlt(alt, fallbackAlt);
  const displaySrc = fallbackSrc || resolvedSrc;
  const activeSrcSet = useOriginalOnly || sized ? undefined : srcSet;
  const activeWebpSrcSet = useOriginalOnly ? undefined : webpSrcSet;

  const handleError = (event: SyntheticEvent<HTMLImageElement>) => {
    if (!useOriginalOnly) {
      const next = fallbackOriginalSrc(resolvedSrc);
      setUseOriginalOnly(true);
      setSrcSet(undefined);
      setWebpSrcSet(undefined);
      if (next !== resolvedSrc) {
        setFallbackSrc(next);
      }
    }
    onError?.(event);
  };

  return (
    <picture className="contents">
      {activeWebpSrcSet && (
        <source type="image/webp" srcSet={activeWebpSrcSet} sizes={sizes} />
      )}
      <img
        src={displaySrc}
        srcSet={activeSrcSet}
        sizes={activeSrcSet ? sizes : undefined}
        alt={resolvedAlt}
        className={className}
        loading={loading}
        decoding={decoding}
        width={intrinsicWidth}
        height={intrinsicHeight}
        style={style}
        onError={handleError}
        {...rest}
      />
    </picture>
  );
}
