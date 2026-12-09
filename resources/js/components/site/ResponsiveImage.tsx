import { defaultAlt } from "@/utils/responsiveImage";
import { useEffect, useMemo, useState, type ImgHTMLAttributes, type SyntheticEvent } from "react";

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
 * Candidates when a compact/WebP delivery URL 404s (common on staging when
 * `images:optimize` derivatives were not uploaded).
 * Example: foo-480w.webp → foo.png, foo.jpg, foo.webp
 */
function buildFallbackCandidates(src: string): string[] {
  const match = src.match(/^(.*?)(?:-\d+w)?\.([a-zA-Z0-9]+)(\?.*)?$/i);
  if (!match) return [];

  const base = match[1];
  const query = match[3] ?? "";
  // Photos usually ship as JPG; logos as PNG — try both before giving up.
  const candidates = [
    `${base}.jpg${query}`,
    `${base}.jpeg${query}`,
    `${base}.png${query}`,
    `${base}.webp${query}`,
  ];

  return [...new Set(candidates.filter((candidate) => candidate !== src))];
}

/**
 * Never invents missing -Nw / .webp URLs. Explicit srcSet/webpSrcSet from the
 * caller are respected; stale /image-variants.json is ignored because staging
 * often ships the manifest without the derivative files.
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
  const fallbackCandidates = useMemo(
    () => (resolvedSrc ? buildFallbackCandidates(resolvedSrc) : []),
    [resolvedSrc],
  );

  const [srcSet, setSrcSet] = useState<string | undefined>(srcSetProp);
  const [webpSrcSet, setWebpSrcSet] = useState<string | undefined>(webpSrcSetProp);
  const [displaySrc, setDisplaySrc] = useState(resolvedSrc);
  const [fallbackIndex, setFallbackIndex] = useState(0);

  useEffect(() => {
    setSrcSet(srcSetProp);
    setWebpSrcSet(webpSrcSetProp);
    setDisplaySrc(resolvedSrc);
    setFallbackIndex(0);
  }, [srcSetProp, webpSrcSetProp, resolvedSrc]);

  if (!resolvedSrc) {
    return null;
  }

  const resolvedAlt = decorative ? "" : defaultAlt(alt, fallbackAlt);
  const activeSrcSet = sized ? undefined : srcSet;
  const activeWebpSrcSet = webpSrcSet;

  const handleError = (event: SyntheticEvent<HTMLImageElement>) => {
    setSrcSet(undefined);
    setWebpSrcSet(undefined);

    if (fallbackIndex < fallbackCandidates.length) {
      setDisplaySrc(fallbackCandidates[fallbackIndex]);
      setFallbackIndex((index) => index + 1);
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
        width={width}
        height={height}
        style={style}
        onError={handleError}
        {...rest}
      />
    </picture>
  );
}
