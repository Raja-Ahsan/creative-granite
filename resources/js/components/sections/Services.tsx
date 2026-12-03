import { CmsHeading } from "@/components/site/CmsHeading";
import { Reveal } from "@/components/site/Reveal";
import { useSection, useSiteContent } from "@/contexts/SiteContentContext";
import { serviceSectionHref } from "@/utils/serviceAnchors";
import { cmsText } from "@/utils/cmsText";
import { sectionHeadingDark } from "@/utils/typography";

export function Services() {
  const { services, servicesPage } = useSiteContent();
  const section = useSection("services");
  const pageSections = servicesPage?.sections ?? [];
  const eyebrow = cmsText(section.eyebrow);
  const heading = cmsText(section.heading);

  return (
    <section id="services" className="relative bg-ink py-28 text-cream md:py-40">
      <div className="pointer-events-none absolute inset-0 grain opacity-40" />
      <div className="relative mx-auto max-w-[1400px] px-6 md:px-10">
        <Reveal>
          {eyebrow && (
            <div className="flex items-center gap-3 text-cream/60">
              <span className="h-px w-12 bg-cream/40" />
              <CmsHeading tag={section.eyebrowTag} fallback="span" className="eyebrow">
                {eyebrow}
              </CmsHeading>
            </div>
          )}
          {heading && (
            <CmsHeading tag={section.headingTag} fallback="h2" className={`mt-6 max-w-4xl ${sectionHeadingDark}`}>
              {heading}
            </CmsHeading>
          )}
        </Reveal>

        <div className="mt-12 divide-y divide-cream/15 border-y border-cream/15 md:mt-16">
          {services.map((service, i) => (
            <Reveal key={service.slug} delay={i * 100}>
              <a
                href={serviceSectionHref(service.title, pageSections, i)}
                data-cursor="learn"
                className="group relative grid cursor-pointer grid-cols-12 gap-6 py-10 transition-colors duration-500 hover:bg-cream/[0.04] md:py-14"
              >
                <div className="col-span-2 md:col-span-1">
                  <span className="font-mono text-sm opacity-50">0{i + 1}</span>
                </div>
                <div className="col-span-10 md:col-span-5">
                  <h3 className="font-display text-2xl transition-transform duration-500 group-hover:translate-x-2 md:text-5xl">
                    {service.title}
                  </h3>
                </div>
                <div className="col-span-12 md:col-span-5">
                  <p className="text-cream/70 md:text-lg">{service.excerpt}</p>
                </div>
                <div className="col-span-12 flex items-center justify-end md:col-span-1">
                  <span className="text-2xl transition-transform duration-500 group-hover:rotate-45">
                    +
                  </span>
                </div>
              </a>
            </Reveal>
          ))}
        </div>

        <Reveal delay={300} className="mt-12 flex justify-center md:mt-16">
          <a
            href="/services"
            data-cursor="services"
            className="btn-magnetic btn-magnetic-inverse inline-flex items-center gap-3 rounded-full border border-cream px-10 py-5 text-xs font-medium tracking-[0.25em] text-cream"
          >
            <span>View all services</span>
            <span className="relative z-[2]">→</span>
          </a>
        </Reveal>
      </div>
    </section>
  );
}
