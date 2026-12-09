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
  // Encode each path segment so filenames with spaces/parens resolve correctly.
  const encodedDir = dir
    .split("/")
    .map((segment) => (segment ? encodeURIComponent(decodeURIComponent(segment)) : ""))
    .join("/");
  return `${encodedDir}${encodeURIComponent(decodeURIComponent(name))}.${ext}${search}${hash}`;
}

/** Same-basename WebP sibling for JPEG/PNG sources (never invents width variants). */
export function webpSibling(src: string): string | null {
  const parts = splitUrl(src);
  if (!parts) return null;
  const parsed = parsePath(parts.pathname);
  if (!parsed || !isRaster(parsed.ext) || parsed.ext === "webp") return null;
  return rebuild(parsed.dir, parsed.name, "webp", parts.search, parts.hash);
}

export function defaultAlt(alt: string | undefined, fallback: string): string {
  const trimmed = (alt ?? "").trim();
  return trimmed || fallback;
}
