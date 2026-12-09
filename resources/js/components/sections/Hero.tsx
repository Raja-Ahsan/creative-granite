import { useEffect, useRef, useState, type RefObject } from "react";
import { ResponsiveImage } from "@/components/site/ResponsiveImage";
import { useSiteContent } from "@/contexts/SiteContentContext";
import { HeroIntro } from "./HeroIntro";

function HeroSlider({
  parallaxRef,
  slides,
}: {
  parallaxRef: RefObject<HTMLDivElement | null>;
  slides: { src: string; alt: string }[];
}) {
  const [active, setActive] = useState(0);
  // Only mount the active slide (+ briefly the previous one while fading) so Lighthouse
  // does not download every carousel image during the LCP window.
  const [mounted, setMounted] = useState(() => new Set<number>([0]));

  useEffect(() => {
    setMounted((prev) => {
      if (prev.has(active)) return prev;
      const next = new Set(prev);
      next.add(active);
      return next;
    });
  }, [active]);

  useEffect(() => {
    if (slides.length <= 1) return;

    let interval = 0;
    // Delay autoplay so the first paint / LCP is not competing with slide 2+.
    const start = window.setTimeout(() => {
      interval = window.setInterval(() => setActive((i) => (i + 1) % slides.length), 5500);
    }, 10000);

    return () => {
      window.clearTimeout(start);
      if (interval) window.clearInterval(interval);
    };
  }, [slides.length]);

  if (!slides.length) return null;

  return (
    <>
      <div ref={parallaxRef} className="pointer-events-none absolute inset-0 will-change-transform">
        {slides.map((slide, i) => {
          if (!mounted.has(i)) return null;
          return (
            <ResponsiveImage
              key={`${slide.src}-${i}`}
              src={slide.src}
              alt={slide.alt}
              fallbackAlt="Creative Granite countertop installation in Utah"
              fetchPriority={i === 0 ? "high" : "low"}
              loading={i === 0 ? "eager" : "lazy"}
              sizes="100vw"
              width={800}
              height={533}
              className={`absolute inset-0 h-full w-full object-cover object-[center_70%] transition-opacity duration-[1600ms] ease-in-out ${
                i === active ? "opacity-100" : "opacity-0"
              }`}
              style={{ transform: "scale(1.05)" }}
            />
          );
        })}
      </div>

      <div className="absolute bottom-28 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2.5 md:bottom-32">
        {slides.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setActive(i)}
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === active ? "true" : undefined}
            data-cursor="view"
            className={`h-2 rounded-full transition-all duration-500 ${
              i === active ? "w-9 bg-cream" : "w-2 bg-cream/45 hover:bg-cream/75"
            }`}
          />
        ))}
      </div>
    </>
  );
}

export function Hero() {
  const { heroSlides } = useSiteContent();
  const sectionRef = useRef<HTMLDivElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const layer = parallaxRef.current;
    if (!section || !layer) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let attached = false;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const top = section.getBoundingClientRect().top;
        const y = -top * 0.25;
        layer.style.transform = `translate3d(0, ${y * 0.15}px, 0) scale(1.05)`;
      });
    };

    const enable = () => {
      if (attached) return;
      attached = true;
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    };
    const idle =
      "requestIdleCallback" in window
        ? window.requestIdleCallback(enable, { timeout: 2500 })
        : window.setTimeout(enable, 1800);

    return () => {
      cancelAnimationFrame(raf);
      if (typeof idle === "number" && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(idle);
      } else {
        window.clearTimeout(idle as number);
      }
      if (attached) window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const scrollToNext = () => {
    const next = document.getElementById("who-we-are");
    if (!next) return;
    next.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative h-[86svh] min-h-[28rem] overflow-hidden bg-ink text-cream sm:h-[88svh] sm:min-h-[32rem] md:h-[90svh] md:min-h-[36rem]"
    >
      <HeroSlider parallaxRef={parallaxRef} slides={heroSlides} />

      <div
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-ink/80 via-ink/55 to-ink/75"
        aria-hidden
      />

      <div className="relative z-20 flex h-full items-center justify-center px-0 pt-[5.5rem] pb-28 sm:pt-[6rem] md:pt-[7.5rem] md:pb-32">
        <HeroIntro overlay />
      </div>

      <div className="absolute inset-x-0 bottom-5 z-40 flex justify-center md:bottom-7">
        <button
          type="button"
          onClick={scrollToNext}
          data-cursor="view"
          aria-label="Scroll to next section"
          className="group flex flex-col items-center gap-2.5 rounded-full px-3 py-2 text-cream transition-transform duration-300 hover:-translate-y-0.5"
        >
          <span className="text-[11px] font-medium tracking-[0.32em] text-cream drop-shadow-[0_1px_8px_rgba(0,0,0,0.55)]">
            Scroll
          </span>
          <span className="flex h-11 w-11 items-center justify-center rounded-full border border-cream/80 bg-cream/15 text-cream shadow-[0_8px_24px_rgba(0,0,0,0.35)] backdrop-blur-sm transition-colors duration-300 group-hover:border-cream group-hover:bg-cream/25">
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 animate-bounce"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              aria-hidden
            >
              <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </button>
      </div>
    </section>
  );
}
