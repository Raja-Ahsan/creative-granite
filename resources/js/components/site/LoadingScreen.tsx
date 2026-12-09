/**
 * Former full-viewport splash delayed LCP (~600–900ms) on every cold load
 * (including Lighthouse / Incognito). Kept as a no-op so SiteLayout imports stay stable.
 */
export function LoadingScreen(_props?: { onDone?: () => void }) {
  return null;
}
