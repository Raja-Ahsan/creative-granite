export const VARIANT_WIDTHS = [400, 800, 1200, 1600] as const;

export type ImageVariantMeta = {
  widths?: number[];
  width?: number;
  height?: number;
};

type ManifestMap = Record<string, ImageVariantMeta>;

let manifestCache: ManifestMap | null = null;
let manifestPromise: Promise<ManifestMap> | null = null;

function splitUrl(src: string): { pathname: string; search: string; hash: string } | null {
  try {
    const url = new URL(src, typeof window !== "undefined" ? window.location.origin : "https://www.creativegranite.com");
    return { pathname: url.pathname, search: url.search, hash: url.hash };
  } catch {
    return null;
  }
}

function parsePath(pathname: string): { dir: string; name: string; ext: string } | null {
  const match = pathname.match(/^(.*\/)?([^/]+)\.([a-zA-Z0-9]+)$/);
  if (!match) return null;
  return {
    dir: match[1] ?? "",
    name: match[2],
    ext: match[3].toLowerCase(),
  };
}

function isRaster(ext: string): boolean {
  return ["jpg", "jpeg", "png", "webp", "gif"].includes(ext);
}

function rebuild(dir: string, name: string, ext: string, search: string, hash: string): string {
  const encodedDir = dir
    .split("/")
    .map((segment) => (segment ? encodeURIComponent(decodeURIComponent(segment)) : ""))
    .join("/");
  return `${encodedDir}${encodeURIComponent(decodeURIComponent(name))}.${ext}${search}${hash}`;
}

/** Same-basename WebP sibling for JPEG/PNG sources. */
export function webpSibling(src: string): string | null {
  const parts = splitUrl(src);
  if (!parts) return null;
  const parsed = parsePath(parts.pathname);
  if (!parsed || !isRaster(parsed.ext) || parsed.ext === "webp") return null;
  return rebuild(parsed.dir, parsed.name, "webp", parts.search, parts.hash);
}

export function variantUrl(src: string, width: number): string | null {
  const parts = splitUrl(src);
  if (!parts) return null;
  const parsed = parsePath(parts.pathname);
  if (!parsed || !isRaster(parsed.ext)) return null;
  if (/-\d+w$/i.test(parsed.name)) return null;
  return rebuild(parsed.dir, `${parsed.name}-${width}w`, parsed.ext, parts.search, parts.hash);
}

export function defaultAlt(alt: string | undefined, fallback: string): string {
  const trimmed = (alt ?? "").trim();
  return trimmed || fallback;
}

export function loadImageVariantManifest(): Promise<ManifestMap> {
  if (manifestCache) {
    return Promise.resolve(manifestCache);
  }
  if (manifestPromise) {
    return manifestPromise;
  }

  manifestPromise = new Promise<ManifestMap>((resolve) => {
    const run = () => {
      fetch("/image-variants.json", { credentials: "same-origin" })
        .then(async (response) => {
          if (!response.ok) {
            return {};
          }
          const data = (await response.json()) as ManifestMap;
          return data && typeof data === "object" ? data : {};
        })
        .catch(() => ({}))
        .then((data) => {
          manifestCache = data;
          resolve(data);
        });
    };

    // Keep the LCP window free of this extra JSON fetch.
    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      window.requestIdleCallback(run, { timeout: 5000 });
    } else {
      window.setTimeout(run, 2500);
    }
  });

  return manifestPromise;
}

export function lookupVariantMeta(src: string, manifest: ManifestMap): ImageVariantMeta | null {
  const parts = splitUrl(src);
  if (!parts) return null;
  return manifest[parts.pathname] ?? null;
}

/**
 * Build srcset only for widths known to exist (from optimize manifest).
 * Never invents missing -Nw files.
 */
export function buildSrcSet(src: string, widths: number[], asWebp = false): string | undefined {
  if (!widths.length) return undefined;

  const entries: string[] = [];
  for (const width of widths) {
    const variant = variantUrl(src, width);
    if (!variant) continue;
    const url = asWebp ? webpSibling(variant) : variant;
    if (!url) continue;
    entries.push(`${url} ${width}w`);
  }

  if (!entries.length) return undefined;

  const full = asWebp ? webpSibling(src) : src;
  if (full) {
    entries.push(`${full} 2400w`);
  }

  return entries.join(", ");
}
