import {
  createContext,
  lazy,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";
import { HomePage } from "@/pages/HomePage";

const ContactPage = lazy(() => import("@/pages/ContactPage").then((m) => ({ default: m.ContactPage })));
const GalleryPage = lazy(() => import("@/pages/GalleryPage").then((m) => ({ default: m.GalleryPage })));
const MaterialDetailPage = lazy(() =>
  import("@/pages/MaterialDetailPage").then((m) => ({ default: m.MaterialDetailPage })),
);
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage").then((m) => ({ default: m.NotFoundPage })));
const ProcessPage = lazy(() => import("@/pages/ProcessPage").then((m) => ({ default: m.ProcessPage })));
const ProductDetailPage = lazy(() =>
  import("@/pages/ProductDetailPage").then((m) => ({ default: m.ProductDetailPage })),
);
const ProductsPage = lazy(() => import("@/pages/ProductsPage").then((m) => ({ default: m.ProductsPage })));
const RemnantsPage = lazy(() => import("@/pages/RemnantsPage").then((m) => ({ default: m.RemnantsPage })));
const ServiceDetailPage = lazy(() =>
  import("@/pages/ServiceDetailPage").then((m) => ({ default: m.ServiceDetailPage })),
);
const ServiceGuidePage = lazy(() =>
  import("@/pages/ServiceGuidePage").then((m) => ({ default: m.ServiceGuidePage })),
);
const ServicesPage = lazy(() => import("@/pages/ServicesPage").then((m) => ({ default: m.ServicesPage })));
const WorkGalleryPage = lazy(() =>
  import("@/pages/WorkGalleryPage").then((m) => ({ default: m.WorkGalleryPage })),
);

type NavigateOptions = {
  scroll?: boolean;
};

type SiteRouterContextValue = {
  pathname: string;
  search: string;
  navigate: (to: string, options?: NavigateOptions) => void;
};

const SiteRouterContext = createContext<SiteRouterContextValue>({
  pathname: "/",
  search: "",
  navigate: () => undefined,
});

const RESERVED_ROOT_SEGMENTS = new Set([
  "admin",
  "api",
  "build",
  "confirm-password",
  "contact",
  "dashboard",
  "download-storage",
  "email",
  "estimate-request",
  "forgot-password",
  "gallery",
  "login",
  "logout",
  "materials",
  "password",
  "process",
  "products",
  "profile",
  "register",
  "remnants",
  "reset-password",
  "services",
  "storage",
  "up",
  "verify-email",
  "warranty-request",
  "work",
]);

function normalizePath(path: string): string {
  const clean = path.replace(/\/$/, "");
  return clean === "" ? "/" : clean;
}

function rootSegment(pathname: string): string | null {
  const match = normalizePath(pathname).match(/^\/([^/]+)$/);
  return match?.[1] ?? null;
}

function isKnownServiceSlug(slug: string): boolean {
  if (RESERVED_ROOT_SEGMENTS.has(slug)) return false;
  const content = typeof window !== "undefined" ? window.__SITE_CONTENT__ : undefined;
  if (content?.serviceGuides?.some((guide) => guide.slug === slug)) return true;
  if (content?.services?.some((service) => service.slug === slug)) return true;
  return false;
}

function isServicePagePath(pathname: string): boolean {
  const legacy = /^\/services\/[^/]+\/?$/.test(pathname);
  if (legacy) return true;

  const slug = rootSegment(pathname);
  if (!slug) return false;

  if (typeof window !== "undefined") {
    if (window.__SITE_PAGE__ === "service-guide" || window.__SITE_PAGE__ === "service-detail") {
      return !RESERVED_ROOT_SEGMENTS.has(slug);
    }
  }

  return isKnownServiceSlug(slug);
}

function resolvePage(pathname: string): ComponentType {
  const path = normalizePath(pathname);

  if (path === "/") return HomePage;
  if (path === "/work") return GalleryPage;
  if (path.startsWith("/work/")) return WorkGalleryPage;
  if (path === "/products") return ProductsPage;
  if (path === "/remnants") return RemnantsPage;
  if (path === "/process") return ProcessPage;
  if (path === "/services") return ServicesPage;
  if (path === "/contact") return ContactPage;
  if (path.startsWith("/materials/")) return MaterialDetailPage;
  if (path.startsWith("/products/")) return ProductDetailPage;

  if (isServicePagePath(path)) {
    if (typeof window !== "undefined" && window.__SITE_PAGE__ === "service-guide") {
      return ServiceGuidePage;
    }
    if (typeof window !== "undefined" && window.__SITE_PAGE__ === "service-detail") {
      return ServiceDetailPage;
    }
    if (typeof window !== "undefined" && window.__SITE_SERVICE_GUIDE__) {
      return ServiceGuidePage;
    }
    return ServiceDetailPage;
  }

  return NotFoundPage;
}

function scrollToHash(hash: string | null, behavior: ScrollBehavior = "smooth") {
  if (!hash) {
    window.scrollTo({ top: 0, behavior });
    return true;
  }

  const el = document.getElementById(hash);
  if (!el) return false;

  el.scrollIntoView({ behavior });
  return true;
}

export function SiteRouterProvider({ children }: { children?: ReactNode }) {
  const [pathname, setPathname] = useState(() => normalizePath(window.location.pathname));
  const [search, setSearch] = useState(() => window.location.search);
  const [pendingHash, setPendingHash] = useState<string | null>(() => {
    const hash = window.location.hash.slice(1);
    return hash || null;
  });

  const navigate = useCallback((to: string, options?: NavigateOptions) => {
    const shouldScroll = options?.scroll !== false;
    const url = new URL(to, window.location.origin);
    const nextPath = `${url.pathname}${url.search}${url.hash}`;
    const hash = url.hash ? url.hash.slice(1) : null;

    if (nextPath === `${window.location.pathname}${window.location.search}${window.location.hash}`) {
      if (hash) {
        if (!scrollToHash(hash)) {
          setPendingHash(hash);
        }
      } else if (shouldScroll) {
        setPendingHash(null);
        window.scrollTo(0, 0);
      }
      return;
    }

    window.history.pushState({}, "", nextPath);
    setPathname(normalizePath(url.pathname));
    setSearch(url.search);

    if (hash) {
      // Defer until the destination page has mounted so section anchors exist.
      setPendingHash(hash);
      return;
    }

    setPendingHash(null);
    if (shouldScroll) {
      window.scrollTo(0, 0);
    }
  }, []);

  useEffect(() => {
    if (!pendingHash) return;

    let attempts = 0;
    let timer: number | undefined;

    const tryScroll = () => {
      if (scrollToHash(pendingHash, attempts === 0 ? "auto" : "smooth")) {
        setPendingHash(null);
        return true;
      }
      return false;
    };

    const start = window.setTimeout(() => {
      if (tryScroll()) return;

      timer = window.setInterval(() => {
        attempts += 1;
        if (tryScroll() || attempts >= 40) {
          if (timer) window.clearInterval(timer);
          if (attempts >= 40) {
            setPendingHash(null);
          }
        }
      }, 50);
    }, 30);

    return () => {
      window.clearTimeout(start);
      if (timer) window.clearInterval(timer);
    };
  }, [pendingHash, pathname]);

  useEffect(() => {
    const onPopState = () => {
      const hash = window.location.hash.slice(1) || null;
      setPathname(normalizePath(window.location.pathname));
      setSearch(window.location.search);
      if (hash) {
        if (!scrollToHash(hash)) {
          setPendingHash(hash);
        } else {
          setPendingHash(null);
        }
        return;
      }

      setPendingHash(null);
      window.scrollTo(0, 0);
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      const anchor = (event.target as HTMLElement | null)?.closest("a");
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) {
        return;
      }

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("mailto:") || href.startsWith("tel:") || href === "#estimate") {
        return;
      }

      const url = new URL(anchor.href, window.location.origin);
      if (url.hash === "#estimate") {
        return;
      }
      if (url.origin !== window.location.origin || url.pathname.startsWith("/admin")) {
        return;
      }

      // Service pages are SSR-backed. A client-side route swap would change the URL
      // but keep the previous guide/detail payload. Allow a full browser navigation.
      if (isServicePagePath(url.pathname)) {
        return;
      }

      event.preventDefault();
      navigate(`${url.pathname}${url.search}${url.hash}`);
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [navigate]);

  const value = useMemo(() => ({ pathname, search, navigate }), [pathname, search, navigate]);
  const Page = resolvePage(pathname);
  const isHome = normalizePath(pathname) === "/";

  return (
    <SiteRouterContext.Provider value={value}>
      {isHome ? (
        <Page />
      ) : (
        <Suspense fallback={<div className="min-h-[40vh] bg-cream" aria-hidden />}>
          <Page />
        </Suspense>
      )}
      {children}
    </SiteRouterContext.Provider>
  );
}

export function useSiteRouter(): SiteRouterContextValue {
  return useContext(SiteRouterContext);
}

export function useServiceSlug(): string | undefined {
  const { pathname } = useSiteRouter();
  const path = normalizePath(pathname);
  const legacy = path.match(/^\/services\/([^/]+)$/);
  if (legacy) return legacy[1];

  const slug = rootSegment(path);
  if (!slug || RESERVED_ROOT_SEGMENTS.has(slug)) return undefined;
  return slug;
}

export function servicePageHref(slug: string): string {
  return `/${slug}`;
}

export function useWorkGallerySlug(): string | undefined {
  const { pathname } = useSiteRouter();
  const match = pathname.match(/^\/work\/([^/]+)$/);
  return match?.[1] ? decodeURIComponent(match[1]) : undefined;
}

export function useMaterialSlug(): string | undefined {
  const { pathname } = useSiteRouter();
  const match = pathname.match(/^\/materials\/([^/]+)$/);
  return match?.[1];
}

export function materialDetailHref(slug: string): string {
  return `/materials/${slug}`;
}

export function useProductSlug(): string | undefined {
  const { pathname } = useSiteRouter();
  const match = pathname.match(/^\/products\/([^/]+)$/);
  return match?.[1];
}

export function useCategorySlugFromUrl(): string | null {
  const { search } = useSiteRouter();
  return new URLSearchParams(search).get("category");
}

export function productDetailHref(slug: string, categorySlug?: string | null): string {
  if (!categorySlug) {
    return `/products/${slug}`;
  }

  return `/products/${slug}?category=${encodeURIComponent(categorySlug)}`;
}

export function productsListHref(categorySlug?: string | null): string {
  if (!categorySlug) {
    return "/products";
  }

  return `/products?category=${encodeURIComponent(categorySlug)}`;
}
