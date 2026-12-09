import { Footer, Header } from "@/components/sections";
import { CmsHeading } from "@/components/site/CmsHeading";
import { ResponsiveImage } from "@/components/site/ResponsiveImage";
import { Reveal } from "@/components/site/Reveal";
import { useEstimateModal } from "@/contexts/EstimateModalContext";
import { useWarrantyModal } from "@/contexts/WarrantyModalContext";
import { useSiteContent } from "@/contexts/SiteContentContext";
import { SiteLayout } from "@/layouts/SiteLayout";
import { serviceSectionId } from "@/utils/serviceAnchors";
import { cmsText } from "@/utils/cmsText";
import { bodyCopyLight, sectionHeadingLight } from "@/utils/typography";

export function ServicesPage() {
  const { openEstimateModal } = useEstimateModal();
  const { openWarrantyModal } = useWarrantyModal();
  const { servicesPage } = useSiteContent();
  const { repairs, cta } = servicesPage;
  const isSingleRepairsCard = repairs.showWarrantyCard !== repairs.showRepairsCard;
  const pageEyebrow = cmsText(servicesPage.eyebrow);
  const pageHeading = cmsText(servicesPage.heading);
  const repairsEyebrow = cmsText(repairs.eyebrow);
  const repairsHeading = cmsText(repairs.heading);
  const ctaHeading = cmsText(cta.heading);

  return (
    <SiteLayout>
      <main>
        {/* Page hero */}
        <Header />

        <section className="relative overflow-hidden bg-cream pb-10 pt-[calc(4.25rem+5rem)] md:pb-14 md:pt-[calc(6.5rem+7rem)]">
          <div className="pointer-events-none absolute inset-0 noise-overlay opacity-60" />
          <div className="relative mx-auto max-w-[1400px] px-6 md:px-10">
            <Reveal>
              {pageEyebrow && (
                <div className="flex items-center gap-3 text-foreground/60">
                  <span className="h-px w-12 bg-foreground/40" />
                  <CmsHeading tag={servicesPage.eyebrowTag} fallback="span" className="eyebrow">
                    {pageEyebrow}
                  </CmsHeading>
                </div>
              )}
              {pageHeading && (
                <CmsHeading
                  tag={servicesPage.headingTag}
                  fallback="h1"
                  className={`mt-6 max-w-4xl ${sectionHeadingLight}`}
                >
                  {pageHeading}
                </CmsHeading>
              )}
              <p className={`mt-8 max-w-2xl ${bodyCopyLight}`}>{servicesPage.body}</p>
            </Reveal>
          </div>

          <Reveal delay={120} className="relative mt-12 md:mt-16">
            <div className="aspect-[16/9] w-full overflow-hidden bg-bone md:aspect-[21/9]">
              <ResponsiveImage
                src={servicesPage.heroImage}
                alt={pageHeading || "Services"}
                className="h-full w-full object-cover"
                fetchPriority="high"
                sizes="100vw"
                width={2000}
                height={857}
              />
            </div>
          </Reveal>
        </section>

        {/* Primary services */}
        {servicesPage.sections.map((service, index) => {
          const sectionId = service.slug || serviceSectionId(service.title);

          return (
          <section
            key={`${service.number}-${sectionId}`}
            id={sectionId}
            className={`relative scroll-mt-28 py-20 md:scroll-mt-36 md:py-28 ${index % 2 === 0 ? "bg-ink text-cream" : "bg-cream text-foreground"}`}
          >
            <div
              className={`pointer-events-none absolute inset-0 ${index % 2 === 0 ? "grain opacity-40" : "noise-overlay opacity-50"}`}
            />
            <div className="relative mx-auto max-w-[1400px] px-6 md:px-10">
              <Reveal>
                <div className="grid grid-cols-12 gap-6 md:gap-10">
                  <div className="col-span-12 md:col-span-2">
                    <span
                      className={`font-mono text-sm tracking-[0.16em] ${index % 2 === 0 ? "text-cream/45" : "text-foreground/40"}`}
                    >
                      {service.number}
                    </span>
                  </div>
                  <div className="col-span-12 md:col-span-10">
                    <h2
                      className={`max-w-3xl font-display text-[clamp(1.75rem,3.8vw,3.25rem)] uppercase leading-[0.95] tracking-[-0.02em] ${index % 2 === 0 ? "text-cream" : "text-black"}`}
                    >
                      {service.title}
                    </h2>
                    <p
                      className={`mt-6 max-w-2xl text-base leading-relaxed md:text-lg ${index % 2 === 0 ? "text-cream/70" : "text-foreground/70"}`}
                    >
                      {service.body}
                    </p>
                  </div>
                </div>
              </Reveal>

              <Reveal delay={100} className="mt-10 md:mt-14">
                <div className="aspect-[16/10] w-full overflow-hidden bg-bone md:aspect-[21/9]">
                  <ResponsiveImage
                    src={service.hero}
                    alt={service.title}
                    className="h-full w-full object-cover"
                    sizes="100vw"
                    width={2000}
                    height={857}
                  />
                </div>
              </Reveal>

              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3 md:mt-4 md:gap-4">
                {service.supporting.map((src, i) => (
                  <Reveal key={`${src}-${i}`} delay={140 + i * 60}>
                    <div className="aspect-[4/3] overflow-hidden bg-bone">
                      <ResponsiveImage
                        src={src}
                        alt={`${service.title} project ${i + 1}`}
                        className="h-full w-full object-cover"
                        sizes="(max-width: 640px) 100vw, 33vw"
                        width={1200}
                        height={900}
                      />
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
          );
        })}

        {/* Repairs & Warranty */}
        <section id="repairs-warranty" className="relative scroll-mt-28 bg-ink pb-20 pt-10 text-cream md:scroll-mt-36 md:pb-28 md:pt-10">
          <div className="pointer-events-none absolute inset-0 grain opacity-40" />
          <div className="relative mx-auto max-w-[1400px] px-6 md:px-10">
            <Reveal>
              <div className="grid grid-cols-12 gap-6 md:gap-10">
                <div className="col-span-12 md:col-span-2">
                  <span className="font-mono text-sm tracking-[0.16em] text-cream/45">{repairs.number}</span>
                </div>
                <div className="col-span-12 md:col-span-10">
                  {repairsEyebrow && (
                    <CmsHeading tag={repairs.eyebrowTag} fallback="span" className="eyebrow text-cream/50">
                      {repairsEyebrow}
                    </CmsHeading>
                  )}
                  {repairsHeading && (
                    <CmsHeading
                      tag={repairs.headingTag}
                      fallback="h2"
                      className="mt-4 max-w-3xl font-display text-[clamp(1.75rem,3.8vw,3.25rem)] uppercase leading-[0.95] tracking-[-0.02em] text-cream"
                    >
                      {repairsHeading}
                    </CmsHeading>
                  )}
                  <p className="mt-6 max-w-2xl text-base leading-relaxed text-cream/70 md:text-lg">{repairs.body}</p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={100} className="mt-10 md:mt-14">
              <div className="aspect-[16/10] w-full overflow-hidden bg-bone md:aspect-[21/9]">
                <ResponsiveImage
                  src={repairs.image}
                  alt={repairsHeading || "Repairs and warranty"}
                  className="h-full w-full object-cover"
                  sizes="100vw"
                  width={2000}
                  height={857}
                />
              </div>
            </Reveal>

            {(repairs.showWarrantyCard || repairs.showRepairsCard) && (
            <div
              className={`mt-10 grid grid-cols-1 gap-6 md:mt-14 md:gap-8 ${
                repairs.showWarrantyCard && repairs.showRepairsCard
                  ? "md:grid-cols-2"
                  : "md:mx-auto md:max-w-xl"
              }`}
            >
              {repairs.showWarrantyCard && (
              <Reveal delay={120}>
                <div className="flex h-full flex-col border border-cream/15 bg-cream/[0.04] p-8 md:p-10">
                  <h3
                    className={`font-display text-2xl uppercase tracking-[-0.01em] text-cream md:text-3xl ${
                      isSingleRepairsCard ? "text-center" : ""
                    }`}
                  >
                    {repairs.warrantyTitle}
                  </h3>
                  <ul className="mt-8 space-y-4 text-cream/75">
                    {repairs.warrantyPoints.map((point) => (
                      <li key={point} className="flex gap-3 text-sm leading-relaxed md:text-base">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                  <div className={`mt-auto pt-10 ${isSingleRepairsCard ? "text-center" : ""}`}>
                    <button
                      type="button"
                      onClick={openWarrantyModal}
                      data-cursor="estimate"
                      className="btn-magnetic inline-flex items-center gap-3 rounded-full border border-cream bg-transparent px-8 py-4 text-xs font-medium tracking-[0.22em] text-cream"
                    >
                      <span>{repairs.warrantyCta}</span>
                      <span className="relative z-[2]">→</span>
                    </button>
                  </div>
                </div>
              </Reveal>
              )}

              {repairs.showRepairsCard && (
              <Reveal delay={180}>
                <div className="flex h-full flex-col border border-cream/15 bg-cream/[0.04] p-8 md:p-10">
                  <h3
                    className={`font-display text-2xl uppercase tracking-[-0.01em] text-cream md:text-3xl ${
                      isSingleRepairsCard ? "text-center" : ""
                    }`}
                  >
                    {repairs.repairsTitle}
                  </h3>
                  <ul className="mt-8 space-y-4 text-cream/75">
                    {repairs.repairsPoints.map((point) => (
                      <li key={point} className="flex gap-3 text-sm leading-relaxed md:text-base">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                  <div className={`mt-auto pt-10 ${isSingleRepairsCard ? "text-center" : ""}`}>
                    <button
                      type="button"
                      onClick={openEstimateModal}
                      data-cursor="estimate"
                      className="btn-magnetic inline-flex items-center gap-3 rounded-full border border-cream bg-cream px-8 py-4 text-xs font-medium tracking-[0.22em] text-ink"
                    >
                      <span>{repairs.repairsCta}</span>
                      <span className="relative z-[2]">→</span>
                    </button>
                  </div>
                </div>
              </Reveal>
              )}
            </div>
            )}
          </div>
        </section>

        {/* Final CTA */}
        <section className="relative overflow-hidden bg-cream py-28 md:py-36">
          <div className="pointer-events-none absolute inset-0 noise-overlay" />
          <div className="relative mx-auto max-w-[1400px] px-6 text-center md:px-10">
            <Reveal>
              {ctaHeading && (
                <CmsHeading tag={cta.headingTag} fallback="h2" className={`mx-auto max-w-4xl ${sectionHeadingLight}`}>
                  {ctaHeading}
                </CmsHeading>
              )}
              <p className={`mx-auto mt-8 max-w-[750px] text-lg ${bodyCopyLight}`}>{cta.body}</p>
              <div className="mt-12 flex justify-center">
                <button
                  type="button"
                  onClick={openEstimateModal}
                  data-cursor="estimate"
                  className="btn-magnetic inline-flex items-center gap-3 rounded-full border border-foreground bg-foreground px-10 py-5 text-xs font-medium tracking-[0.25em] text-cream"
                >
                  <span>{cta.button}</span>
                  <span className="relative z-[2]">→</span>
                </button>
              </div>
            </Reveal>
          </div>
        </section>

        <Footer />
      </main>
    </SiteLayout>
  );
}
