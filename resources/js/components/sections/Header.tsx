import { useEffect, useRef, useState } from "react";
import { ResponsiveImage } from "@/components/site/ResponsiveImage";
import { useEstimateModal } from "@/contexts/EstimateModalContext";
import { useSiteContent } from "@/contexts/SiteContentContext";

function isEstimateLink(href: string): boolean {
  return href === "#estimate" || href.endsWith("#estimate");
}

function isServicesLink(label: string, href: string): boolean {
  return label.toLowerCase() === "services" || href === "/services" || href.endsWith("/services");
}

export function Header() {
  const { settings, navLeft, navRight, serviceGuides: serviceGuidesRaw } = useSiteContent();
  const serviceGuides = serviceGuidesRaw ?? [];
  const { openEstimateModal } = useEstimateModal();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const scrolledRef = useRef(false);
  const servicesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const next = window.scrollY > 24;
        if (next !== scrolledRef.current) {
          scrolledRef.current = next;
          setScrolled(next);
        }
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (!servicesRef.current?.contains(event.target as Node)) {
        setServicesOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  const leftNav = navLeft ?? [];
  const rightNav = navRight ?? [];
  const textNavRight = rightNav.filter(([, h]) => !isEstimateLink(h));
  const estimateNav = rightNav.find(([, h]) => isEstimateLink(h));
  const estimateLabel = estimateNav?.[0] ?? "Get an Estimate";
  const navMobile = [...leftNav, ...textNavRight] as const;
  const hasServiceGuides = serviceGuides.length > 0;

  const renderNavItem = (label: string, href: string) => {
    if (isServicesLink(label, href) && hasServiceGuides) {
      return (
        <div key={label} className="relative" ref={servicesRef} onMouseEnter={() => setServicesOpen(true)} onMouseLeave={() => setServicesOpen(false)}>
          <a
            href={href || "/services"}
            className="link-underline inline-flex items-center gap-1.5 text-sm font-medium text-cream/80 hover:text-cream"
            aria-expanded={servicesOpen}
            onClick={() => setServicesOpen(false)}
          >
            <span>{label}</span>
            <span className={`text-[10px] transition-transform ${servicesOpen ? "rotate-180" : ""}`} aria-hidden>
              ▼
            </span>
          </a>
          {servicesOpen && (
            <div className="absolute left-0 top-full z-50 pt-3">
              <div className="min-w-[260px] border border-cream/15 bg-ink/95 py-2 shadow-xl backdrop-blur-md">
                {serviceGuides.map((guide) => (
                  <a
                    key={guide.slug}
                    href={guide.href}
                    className="block px-4 py-2.5 text-sm text-cream/80 transition-colors hover:bg-cream/10 hover:text-cream"
                  >
                    {guide.title}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      );
    }

    return (
      <a key={label} href={href} className="link-underline text-sm font-medium text-cream/80 hover:text-cream">
        {label}
      </a>
    );
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 overflow-x-clip text-cream transition-all duration-500 ${
        scrolled
          ? "border-b border-cream/15 bg-ink/80 backdrop-blur-md"
          : "bg-ink/50 backdrop-blur-sm"
      }`}
    >
      <div className="mx-auto hidden max-w-[1400px] grid-cols-3 items-center px-6 py-4 md:grid md:px-10 md:py-5">
        <nav className="flex items-center gap-6 lg:gap-8">
          {leftNav.map(([l, h]) => renderNavItem(l, h))}
        </nav>

        <a href="/" className="flex justify-center" data-cursor="home">
          <ResponsiveImage
            src={settings.logo}
            alt="Creative Granite & Design"
            loading="eager"
            fetchPriority="low"
            sizes="240px"
            width={480}
            height={160}
            className="h-14 w-auto max-w-[240px] object-contain lg:h-[4.5rem]"
          />
        </a>

        <div className="flex items-center justify-end gap-6 lg:gap-8">
          {textNavRight.map(([l, h]) => renderNavItem(l, h))}
          <a href="/contact" className="link-underline text-sm font-medium text-cream/80 hover:text-cream">
            Contact
          </a>
          <button
            type="button"
            onClick={openEstimateModal}
            data-cursor="estimate"
            className="btn-magnetic btn-magnetic-inverse group inline-flex shrink-0 items-center gap-2 rounded-full border border-cream bg-cream px-5 py-2.5 text-xs font-medium tracking-[0.18em] text-ink"
          >
            <span>{estimateLabel}</span>
            <span className="relative z-[2] inline-block transition-transform group-hover:translate-x-1">→</span>
          </button>
        </div>
      </div>

      <div className="mx-auto flex min-w-0 max-w-[1400px] items-center justify-between gap-2 px-4 py-3 md:hidden">
        <a href="/" className="min-w-0 flex-1 overflow-hidden" data-cursor="home">
          <ResponsiveImage
            src={settings.logo}
            alt="Creative Granite & Design"
            loading="eager"
            fetchPriority="low"
            sizes="180px"
            width={360}
            height={120}
            className="block h-11 w-auto max-w-full object-contain object-left sm:h-14"
          />
        </a>
        <button
          aria-label="Menu"
          onClick={() => setOpen((v) => !v)}
          className="flex h-10 w-10 shrink-0 items-center justify-center"
        >
          <div className="flex flex-col gap-1.5">
            <span className={`block h-px w-6 bg-cream transition-transform ${open ? "translate-y-[6px] rotate-45" : ""}`} />
            <span className={`block h-px w-6 bg-cream transition-opacity ${open ? "opacity-0" : ""}`} />
            <span className={`block h-px w-6 bg-cream transition-transform ${open ? "-translate-y-[6px] -rotate-45" : ""}`} />
          </div>
        </button>
      </div>

      {open && (
        <div className="border-t border-cream/10 bg-ink/85 backdrop-blur-md md:hidden">
          <div className="flex flex-col px-6 py-6">
            {navMobile.map(([l, h]) => {
              if (isServicesLink(l, h) && hasServiceGuides) {
                return (
                  <div key={l} className="border-b border-cream/10 py-4">
                    <a href="/services" onClick={() => setOpen(false)} className="block text-2xl text-cream">
                      {l}
                    </a>
                    <div className="mt-3 space-y-2 pl-3">
                      {serviceGuides.map((guide) => (
                        <a
                          key={guide.slug}
                          href={guide.href}
                          onClick={() => setOpen(false)}
                          className="block text-base text-cream/70"
                        >
                          {guide.title}
                        </a>
                      ))}
                    </div>
                  </div>
                );
              }

              return (
                <a
                  key={l}
                  href={h}
                  onClick={() => setOpen(false)}
                  className="border-b border-cream/10 py-4 text-2xl text-cream"
                >
                  {l}
                </a>
              );
            })}
            <a
              href="/contact"
              onClick={() => setOpen(false)}
              className="border-b border-cream/10 py-4 text-2xl text-cream"
            >
              Contact
            </a>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                openEstimateModal();
              }}
              data-cursor="estimate"
              className="mt-6 rounded-full bg-cream py-4 text-center text-sm font-medium tracking-widest text-ink"
            >
              {estimateLabel}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
