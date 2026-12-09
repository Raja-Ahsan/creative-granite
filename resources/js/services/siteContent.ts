import type {
  GalleryAlbum,
  HeroSlide,
  InstagramPost,
  Material,
  NavLink,
  PortfolioItem,
  ProcessStep,
  Product,
  ProductCategory,
  ProjectTypeOption,
  EdgeProfile,
  Remnant,
  FaqItem,
  SectionContent,
  Service,
  ServicesPageContent,
  SiteSettings,
  SiteSocialLink,
  Testimonial,
} from "@/types/content";

export type SiteContentPayload = {
  settings: SiteSettings;
  projectTypes: ProjectTypeOption[];
  heroSlides: HeroSlide[];
  portfolio: PortfolioItem[];
  galleryAlbums: GalleryAlbum[];
  instagramPosts: InstagramPost[];
  materials: Material[];
  edgeProfiles: EdgeProfile[];
  remnants: Remnant[];
  productCategories: ProductCategory[];
  products: Product[];
  services: Service[];
  serviceGuides: { title: string; slug: string; href: string }[];
  servicesPage: ServicesPageContent;
  processSteps: ProcessStep[];
  faqs: FaqItem[];
  testimonials: Testimonial[];
  navLeft: NavLink[];
  navRight: NavLink[];
  footerNavLinks: NavLink[];
  footerSocialLinks: SiteSocialLink[];
  sections: Record<string, SectionContent>;
};

declare global {
  interface Window {
    __SITE_CONTENT__?: SiteContentPayload;
  }
}

export const defaultSiteContent: SiteContentPayload = {
  settings: {
    logo: "/images/site/update-logo.png",
    favicon: "/favicon.ico",
    aboutStoneBath: "/images/site/LakeLine-20.jpg",
    instagramUrl: "#",
    showroomMapsUrl: "",
    addressLine1: "",
    addressLine2: "",
    phone: "",
    email: "",
    hours: "",
    foundedYear: "1998",
    footerTagline: "Built on craftsmanship. Serving Utah since 1998.",
    contactFormIntro: "Tell us about your project — we will follow up with next steps, timing, and a path to estimate.",
    contactBannerImage: "/images/contact/banner.jpg",
    contactDirectionsImage: "/images/contact/directions.jpg",
  },
  projectTypes: [],
  heroSlides: [],
  portfolio: [],
  galleryAlbums: [],
  instagramPosts: [],
  materials: [],
  edgeProfiles: [],
  remnants: [],
  productCategories: [],
  products: [],
  services: [],
  serviceGuides: [],
  servicesPage: {
    eyebrow: "Services",
    heading: "Stone Fabrication for Every Stage of Your Project.",
    body: "From custom homes and remodels to multifamily and commercial spaces, we fabricate, install, and support premium stone surfaces built to last.",
    heroImage: "/images/services/hero.png",
    sections: [],
    repairs: {
      number: "04",
      eyebrow: "Repairs & Warranty",
      heading: "Stand Behind Every Installation",
      body: "Our commitment doesn't end after installation. We provide warranty support for qualifying workmanship and offer repair services to help keep your stone surfaces looking their best.",
      image: "/images/services/repairs-hero-voyager.png",
      warrantyTitle: "Warranty",
      warrantyPoints: [
        "One-year workmanship warranty",
        "Warranty support for qualifying fabrication and installation issues",
        "Dedicated service team",
      ],
      warrantyCta: "Request a Warranty Repair.",
      showWarrantyCard: true,
      repairsTitle: "Repairs",
      repairsPoints: [
        "Repair services available by request",
        "Contact us for an evaluation and quote",
      ],
      repairsCta: "Request a Repair Estimate",
      showRepairsCard: true,
    },
    cta: {
      heading: "Ready to Start Your Project?",
      body: "Whether you're building a custom home, remodeling an existing space, or managing a multifamily or commercial project, our team is ready to bring your vision to life.",
      button: "Get an Estimate",
    },
  },
  processSteps: [],
  faqs: [],
  testimonials: [],
  navLeft: [],
  navRight: [],
  footerNavLinks: [],
  footerSocialLinks: [],
  sections: {},
};

function mergeSiteContent(partial?: Partial<SiteContentPayload> | null): SiteContentPayload {
  const incoming = partial && typeof partial === "object" ? partial : {};
  return {
    ...defaultSiteContent,
    ...incoming,
    settings: { ...defaultSiteContent.settings, ...(incoming.settings ?? {}) },
    servicesPage: {
      ...defaultSiteContent.servicesPage,
      ...(incoming.servicesPage ?? {}),
      repairs: {
        ...defaultSiteContent.servicesPage.repairs,
        ...(incoming.servicesPage?.repairs ?? {}),
      },
      cta: {
        ...defaultSiteContent.servicesPage.cta,
        ...(incoming.servicesPage?.cta ?? {}),
      },
    },
    // Always prefer arrays from defaults when staging/old payloads omit keys.
    projectTypes: incoming.projectTypes ?? defaultSiteContent.projectTypes,
    heroSlides: incoming.heroSlides ?? defaultSiteContent.heroSlides,
    portfolio: incoming.portfolio ?? defaultSiteContent.portfolio,
    galleryAlbums: incoming.galleryAlbums ?? defaultSiteContent.galleryAlbums,
    instagramPosts: incoming.instagramPosts ?? defaultSiteContent.instagramPosts,
    materials: incoming.materials ?? defaultSiteContent.materials,
    edgeProfiles: incoming.edgeProfiles ?? defaultSiteContent.edgeProfiles,
    remnants: incoming.remnants ?? defaultSiteContent.remnants,
    productCategories: incoming.productCategories ?? defaultSiteContent.productCategories,
    products: incoming.products ?? defaultSiteContent.products,
    services: incoming.services ?? defaultSiteContent.services,
    serviceGuides: incoming.serviceGuides ?? defaultSiteContent.serviceGuides,
    processSteps: incoming.processSteps ?? defaultSiteContent.processSteps,
    faqs: incoming.faqs ?? defaultSiteContent.faqs,
    testimonials: incoming.testimonials ?? defaultSiteContent.testimonials,
    navLeft: incoming.navLeft ?? defaultSiteContent.navLeft,
    navRight: incoming.navRight ?? defaultSiteContent.navRight,
    footerNavLinks: incoming.footerNavLinks ?? defaultSiteContent.footerNavLinks,
    footerSocialLinks: incoming.footerSocialLinks ?? defaultSiteContent.footerSocialLinks,
    sections: { ...defaultSiteContent.sections, ...(incoming.sections ?? {}) },
  };
}

export function getInitialSiteContent(): SiteContentPayload {
  return mergeSiteContent(window.__SITE_CONTENT__);
}
