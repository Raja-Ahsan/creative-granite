import type { ComponentType } from "react";
import { ContactPage } from "./ContactPage";
import { GalleryPage } from "./GalleryPage";
import { HomePage } from "./HomePage";
import { RemnantsPage } from "./RemnantsPage";
import { ServiceDetailPage } from "./ServiceDetailPage";
import { ServiceGuidePage } from "./ServiceGuidePage";
import { ServicesPage } from "./ServicesPage";
import { WorkGalleryPage } from "./WorkGalleryPage";

export const pages = {
  home: HomePage,
  gallery: GalleryPage,
  "work-gallery": WorkGalleryPage,
  remnants: RemnantsPage,
  services: ServicesPage,
  "service-detail": ServiceDetailPage,
  "service-guide": ServiceGuidePage,
  contact: ContactPage,
} satisfies Record<string, ComponentType>;

export type PageName = keyof typeof pages;

const pathPageMap: Record<string, PageName> = {
  "/work": "gallery",
  "/remnants": "remnants",
  "/services": "services",
  "/contact": "contact",
};

export function resolvePage(name: string | undefined): ComponentType {
  const path =
    typeof window !== "undefined" ? window.location.pathname.replace(/\/$/, "") || "/" : "/";

  if (typeof window !== "undefined" && window.__SITE_PAGE__ === "service-guide") {
    return ServiceGuidePage;
  }

  if (typeof window !== "undefined" && window.__SITE_PAGE__ === "service-detail") {
    return ServiceDetailPage;
  }

  if (typeof window !== "undefined" && window.__SITE_PAGE__ === "work-gallery") {
    return WorkGalleryPage;
  }

  const isLegacyServicePath = path.startsWith("/services/") && path !== "/services";
  const isRootServicePath =
    /^\/[^/]+$/.test(path) &&
    path !== "/services" &&
    !pathPageMap[path] &&
    path !== "/products" &&
    path !== "/process" &&
    (typeof window !== "undefined" &&
      (window.__SITE_PAGE__ === "service-guide" ||
        window.__SITE_PAGE__ === "service-detail" ||
        Boolean(window.__SITE_SERVICE_GUIDE__)));

  if (isLegacyServicePath || isRootServicePath) {
    if (typeof window !== "undefined" && window.__SITE_SERVICE_GUIDE__) {
      return ServiceGuidePage;
    }
    if (typeof window !== "undefined" && window.__SITE_PAGE__ === "service-guide") {
      return ServiceGuidePage;
    }
    return ServiceDetailPage;
  }

  if (path.startsWith("/work/") && path !== "/work") {
    return WorkGalleryPage;
  }

  const pathPage = typeof window !== "undefined" ? pathPageMap[path] : undefined;

  const pageName =
    name ||
    (typeof window !== "undefined" ? window.__SITE_PAGE__ : undefined) ||
    pathPage;

  if (pageName && pageName in pages) {
    return pages[pageName as PageName];
  }

  return HomePage;
}
