import { lazy, Suspense, type ReactNode } from "react";
import { DeferredSection } from "@/components/site/DeferredSection";
import { Footer, Header, Hero } from "@/components/sections";
import { SiteLayout } from "@/layouts/SiteLayout";

const WhoWeAre = lazy(() =>
  import("@/components/sections/WhoWeAre").then((m) => ({ default: m.WhoWeAre })),
);
const Work = lazy(() => import("@/components/sections/Work").then((m) => ({ default: m.Work })));
const Services = lazy(() =>
  import("@/components/sections/Services").then((m) => ({ default: m.Services })),
);
const Materials = lazy(() =>
  import("@/components/sections/Materials").then((m) => ({ default: m.Materials })),
);
const Testimonial = lazy(() =>
  import("@/components/sections/Testimonial").then((m) => ({ default: m.Testimonial })),
);
const InstagramSection = lazy(() =>
  import("@/components/sections/InstagramSection").then((m) => ({ default: m.InstagramSection })),
);
const Faq = lazy(() => import("@/components/sections/Faq").then((m) => ({ default: m.Faq })));
const CTA = lazy(() => import("@/components/sections/CTA").then((m) => ({ default: m.CTA })));

function BelowFold({
  children,
  minHeightClassName,
}: {
  children: ReactNode;
  minHeightClassName?: string;
}) {
  return (
    <DeferredSection minHeightClassName={minHeightClassName}>
      <Suspense fallback={<div className={minHeightClassName ?? "min-h-[12rem]"} aria-hidden />}>
        {children}
      </Suspense>
    </DeferredSection>
  );
}

export function HomePage() {
  return (
    <SiteLayout>
      <main>
        <Header />
        <Hero />
        <BelowFold minHeightClassName="min-h-[28rem]">
          <WhoWeAre />
        </BelowFold>
        <BelowFold minHeightClassName="min-h-[24rem]">
          <Work />
        </BelowFold>
        <BelowFold minHeightClassName="min-h-[24rem]">
          <Services />
        </BelowFold>
        <BelowFold minHeightClassName="min-h-[32rem]">
          <Materials showHelpCta showRemnantsCta />
        </BelowFold>
        <BelowFold minHeightClassName="min-h-[16rem]">
          <Testimonial />
        </BelowFold>
        <BelowFold minHeightClassName="min-h-[20rem]">
          <InstagramSection />
        </BelowFold>
        <BelowFold minHeightClassName="min-h-[20rem]">
          <Faq />
        </BelowFold>
        <BelowFold minHeightClassName="min-h-[16rem]">
          <CTA />
        </BelowFold>
        <Footer />
      </main>
    </SiteLayout>
  );
}
