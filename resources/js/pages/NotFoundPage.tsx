import { Footer, Header } from "@/components/sections";
import { Reveal } from "@/components/site/Reveal";
import { SiteLayout } from "@/layouts/SiteLayout";
import { useSiteRouter } from "@/router/SiteRouter";
import { bodyCopyLight, sectionHeadingLight } from "@/utils/typography";

export function NotFoundPage() {
  const { navigate } = useSiteRouter();

  return (
    <SiteLayout>
      <main>
        <Header />
        <section className="relative overflow-hidden bg-cream pb-24 pt-[calc(4.25rem+5rem)] md:pb-32 md:pt-[calc(6.5rem+7rem)]">
          <div className="pointer-events-none absolute inset-0 noise-overlay opacity-50" />
          <div className="relative mx-auto max-w-[900px] px-6 text-center md:px-10">
            <Reveal>
              <p className="eyebrow text-foreground/50">404</p>
              <h1 className={`mx-auto mt-5 max-w-3xl ${sectionHeadingLight}`}>Page not found</h1>
              <p className={`mx-auto mt-7 max-w-xl ${bodyCopyLight}`}>
                Sorry — that page does not exist or may have moved. Continue with one of these links.
              </p>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                <a
                  href="/"
                  onClick={(event) => {
                    event.preventDefault();
                    navigate("/");
                  }}
                  className="btn-magnetic inline-flex items-center gap-3 rounded-full border border-foreground bg-foreground px-8 py-4 text-xs font-medium tracking-[0.2em] text-cream"
                >
                  Home
                  <span aria-hidden="true">→</span>
                </a>
                <a
                  href="/services"
                  className="inline-flex items-center gap-3 rounded-full border border-foreground/20 px-8 py-4 text-xs font-medium tracking-[0.2em] text-foreground transition hover:border-foreground/40"
                >
                  Services
                </a>
                <a
                  href="/work"
                  className="inline-flex items-center gap-3 rounded-full border border-foreground/20 px-8 py-4 text-xs font-medium tracking-[0.2em] text-foreground transition hover:border-foreground/40"
                >
                  Work
                </a>
                <a
                  href="/contact"
                  className="inline-flex items-center gap-3 rounded-full border border-foreground/20 px-8 py-4 text-xs font-medium tracking-[0.2em] text-foreground transition hover:border-foreground/40"
                >
                  Contact
                </a>
              </div>
            </Reveal>
          </div>
        </section>
        <Footer />
      </main>
    </SiteLayout>
  );
}
