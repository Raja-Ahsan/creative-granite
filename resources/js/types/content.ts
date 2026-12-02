export type HeroSlide = { src: string; alt: string };
export type PortfolioItem = { src: string; title: string; tag: string; featured?: boolean };
export type GalleryAlbum = {
  slug: string;
  title: string;
  kind: "category" | "project";
  description?: string | null;
  cover: string;
  gallery: string;
  images: string[];
};
export type InstagramPost = { src: string; alt: string; url?: string };
export type Material = {
  name: string;
  slug: string;
  desc: string;
  image: string;
  tagline?: string | null;
  intro?: string | null;
  whyChoose?: string[];
  whyChooseHeading?: string | null;
  whyChooseHeadingTag?: string | null;
  whatToKnow?: string | null;
  bestFor?: string | null;
  careGuideUrl?: string | null;
  careGuideLabel?: string | null;
  ctaEyebrow?: string | null;
  ctaEyebrowTag?: string | null;
  ctaHeading?: string | null;
  ctaHeadingTag?: string | null;
  ctaBody?: string | null;
  ctaPrimaryLabel?: string | null;
  ctaSecondaryLabel?: string | null;
  ctaSecondaryUrl?: string | null;
  images?: { src: string; alt: string }[];
  sortOrder?: number;
  featured?: boolean;
  isCallout?: boolean;
};
export type EdgeProfile = {
  name: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  diagram?: string | null;
  sortOrder?: number;
};
export type Remnant = {
  name: string;
  slug: string;
  material?: string | null;
  finish?: string | null;
  dimensions?: string | null;
  thickness?: string | null;
  remnantCode?: string | null;
  quantity?: number | null;
  description?: string | null;
  suitability?: string | null;
  priceLabel?: string | null;
  image?: string | null;
  availabilityStatus?: "available" | "coming_soon";
  isAvailable?: boolean;
  sortOrder?: number;
};
export type ProductImage = { src: string; alt: string; label?: string };
export type ProductCategory = {
  id: number;
  name: string;
  shortName?: string | null;
  slug: string;
  filterLabel: string;
  sortOrder: number;
};
export type Product = {
  name: string;
  slug: string;
  model?: string | null;
  material?: string | null;
  categoryId?: number | null;
  categorySlug?: string | null;
  bowlDescription?: string | null;
  mount?: string | null;
  gauge?: string | null;
  construction?: string | null;
  dimensions?: string | null;
  colorsFinish?: string | null;
  optionalAccessories?: string | null;
  excerpt: string;
  body?: string | null;
  image?: string | null;
  images: ProductImage[];
  relatedImages: ProductImage[];
};
export type Service = {
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  mainImage?: string | null;
};

export type ServicePageSection = {
  number: string;
  title: string;
  slug: string;
  body: string;
  hero: string;
  supporting: string[];
};

export type ServicesPageContent = {
  eyebrow: string;
  eyebrowTag?: string | null;
  heading: string;
  headingTag?: string | null;
  body: string;
  heroImage: string;
  sections: ServicePageSection[];
  repairs: {
    number: string;
    eyebrow: string;
    eyebrowTag?: string | null;
    heading: string;
    headingTag?: string | null;
    body: string;
    image: string;
    warrantyTitle: string;
    warrantyPoints: string[];
    warrantyCta: string;
    showWarrantyCard: boolean;
    repairsTitle: string;
    repairsPoints: string[];
    repairsCta: string;
    showRepairsCard: boolean;
  };
  cta: {
    heading: string;
    headingTag?: string | null;
    body: string;
    button: string;
  };
};

export type ServiceDetail = Service;
export type ProcessStep = { n: string; t: string; d: string };
export type FaqItem = { question: string; answer: string };
export type Testimonial = { q: string; a: string; r: string };
export type NavLink = readonly [label: string, href: string];
export type SiteSocialLink = { label: string; url: string };
export type ProjectTypeOption = { value: string; label: string };

export type SiteSettings = {
  logo: string;
  favicon?: string;
  aboutStoneBath: string;
  instagramUrl: string;
  showroomMapsUrl: string;
  addressLine1: string;
  addressLine2: string;
  phone: string;
  email: string;
  hours: string;
  foundedYear: string;
  footerTagline: string;
  contactFormIntro: string;
  contactBannerImage?: string | null;
  contactDirectionsImage?: string | null;
};

export type SectionContent = {
  eyebrow?: string | null;
  eyebrowTag?: string | null;
  heading?: string | null;
  headingTag?: string | null;
  subheading?: string | null;
  body?: string | null;
  note?: string | null;
  noteTag?: string | null;
  highlightText?: string | null;
  image?: string | null;
  secondaryImage?: string | null;
  buttonLabel?: string | null;
  buttonUrl?: string | null;
  secondaryButtonLabel?: string | null;
  secondaryButtonUrl?: string | null;
  appointmentLabel?: string | null;
};
