import { CmsHeading } from "@/components/site/CmsHeading";
import { Reveal } from "@/components/site/Reveal";
import { useEstimateModal } from "@/contexts/EstimateModalContext";
import { useSection } from "@/contexts/SiteContentContext";
import { cmsText } from "@/utils/cmsText";
import { bodyCopyDark, bodyCopyLight } from "@/utils/typography";

type HeroIntroProps = {
  overlay?: boolean;
};

export function HeroIntro({ overlay = false }: HeroIntroProps) {
  const section = useSection("hero-intro");
  const { openEstimateModal } = useEstimateModal();

  const buttonLabel = section.buttonLabel || "Get an Estimate";
  const buttonUrl = section.buttonUrl || "#estimate";
  const isEstimate = buttonUrl === "#estimate" || buttonUrl.endsWith("#estimate");
  // Keep at most 2 CMS lines so the hero never stacks beyond that.
  const headingLines = cmsText(section.heading)
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 2);

  const buttonClass = overlay
    ? "btn-magnetic btn-magnetic-inverse inline-flex items-center gap-3 rounded-full border border-cream px-8 py-4 text-xs font-medium tracking-[0.2em] text-cream md:px-10 md:py-5"
    : "btn-magnetic inline-flex items-center gap-3 rounded-full border border-foreground bg-foreground px-8 py-4 text-xs font-medium tracking-[0.2em] text-cream md:px-10 md:py-5";

  const content = (
    <div className="mx-auto w-full max-w-[1200px]">
      <Reveal>
        <div
          className={`flex items-center justify-center gap-3 ${overlay ? "text-cream/60" : "text-foreground/60"}`}
        >
          {/* <span className={`h-px w-12 ${overlay ? "bg-cream/40" : "bg-foreground/40"}`} /> */}
          {/* <span className="eyebrow tracking-[0.2em]">{section.eyebrow}</span>
          <span className={`h-px w-12 ${overlay ? "bg-cream/40" : "bg-foreground/40"}`} /> */}
        </div>
      </Reveal>

      {headingLines.length > 0 && (
        <CmsHeading
          tag={section.headingTag}
          fallback="h1"
          className={`mt-2 md:mt-3 mx-auto w-full max-w-full font-display uppercase leading-[1.12] tracking-[-0.01em] ${
            overlay ? "text-cream" : "text-black"
          } text-[clamp(0.68rem,2.85vw,1.85rem)] sm:text-[clamp(0.85rem,2.6vw,2.05rem)] md:text-[clamp(1.2rem,2.35vw,2.45rem)] lg:text-[clamp(1.35rem,2.2vw,2.65rem)]`}
        >
          {headingLines.map((line, index) => (
            <span key={`${line}-${index}`} className="block whitespace-nowrap">
              {index > 0 ? (
                <span
                  aria-hidden="true"
                  className={`mx-auto mb-2.5 mt-2.5 block h-px w-12 sm:mb-3 sm:mt-3 ${
                    overlay ? "bg-cream/55" : "bg-foreground/40"
                  }`}
                />
              ) : null}
              {line}
            </span>
          ))}
        </CmsHeading>
      )}

      {section.subheading && (
        <Reveal delay={300} className={`mt-4 ${overlay ? bodyCopyDark : bodyCopyLight}`}>
          {section.subheading}
        </Reveal>
      )}

      {buttonLabel && (
        <Reveal delay={500} className="mt-7 flex justify-center md:mt-8">
          {isEstimate ? (
            <button
              type="button"
              onClick={openEstimateModal}
              data-cursor="estimate"
              className={buttonClass}
            >
              <span>{buttonLabel}</span>
              <span className="relative z-[2]">→</span>
            </button>
          ) : (
            <a href={buttonUrl} data-cursor="view" className={buttonClass}>
              <span>{buttonLabel}</span>
              <span className="relative z-[2]">→</span>
            </a>
          )}
        </Reveal>
      )}
    </div>
  );

  if (overlay) {
    return (
      <div className="w-full px-3 py-6 text-center sm:px-6 md:px-10 md:py-8">
        {content}
      </div>
    );
  }

  return (
    <section className="relative bg-cream px-6 py-10 text-center md:px-10 md:py-14">
      {content}
    </section>
  );
}
