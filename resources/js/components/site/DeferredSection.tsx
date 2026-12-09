import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";

type DeferredSectionProps = {
  children: ReactNode;
  /** Start loading a little before the section enters the viewport. */
  rootMargin?: string;
  /** Placeholder height so scroll layout stays stable. */
  minHeightClassName?: string;
  /** Wait for scroll or this many ms before observing (keeps LCP free). */
  armAfterMs?: number;
};

/**
 * Mount children only after the placeholder nears the viewport.
 * Cuts below-fold JS/DOM work during LCP.
 */
export function DeferredSection({
  children,
  rootMargin = "0px",
  minHeightClassName = "min-h-[12rem]",
  armAfterMs = 3500,
}: DeferredSectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [armed, setArmed] = useState(false);
  const [show, setShow] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const arm = () => {
      if (!cancelled) setArmed(true);
    };

    const onScroll = () => arm();
    window.addEventListener("scroll", onScroll, { passive: true, once: true });
    window.addEventListener("pointerdown", arm, { once: true });
    const timer = window.setTimeout(arm, armAfterMs);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointerdown", arm);
    };
  }, [armAfterMs]);

  useEffect(() => {
    if (!armed || show) return;
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      setShow(true);
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setShow(true);
        io.disconnect();
      },
      { rootMargin },
    );

    io.observe(el);
    return () => io.disconnect();
  }, [armed, rootMargin, show]);

  return (
    <div ref={ref} className={show ? undefined : minHeightClassName}>
      {show ? children : <div className={minHeightClassName} aria-hidden />}
    </div>
  );
}

export function SuspenseSection({
  children,
  fallback = null,
}: {
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return <Suspense fallback={fallback}>{children}</Suspense>;
}
