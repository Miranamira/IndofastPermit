export interface DeliverableItem {
  label: string;
  detail: string;
}

export interface ProcessStep {
  number: string;
  title: string;
  detail: string;
}

export interface IdealForItem {
  title: string;
  detail: string;
}

export interface ServiceDetail {
  slug: string;
  src: string;
  bg: string;
  panel: string;
  accentDark: string;
  ghostWord: string;
  alt: string;
  title: string;
  tagline: string;
  description: string;
  heroSummary: string;
  price: string;
  turnaround: string;
  imageScale?: number;
  deliverables: DeliverableItem[];
  steps: ProcessStep[];
  idealFor: IdealForItem[];
}

export interface OffsetXY {
  x: number;
  y: number;
  scale?: number;
}

export interface HeroOffsets {
  brand: OffsetXY;
  ghost: OffsetXY;
  copy: OffsetXY;
  discover: OffsetXY;
}

export interface SiteContent {
  brandName: string;
  heroGhostText: string;
  heroGhostFontSize?: number | null;
  discoverLabel: string;
  backLabel: string;
  startOrderLabel: string;
  includedHeading: string;
  includedIntro: string;
  howItWorksHeading: string;
  perfectForHeading: string;
  perfectForIntro: string;
  exploreHeading: string;
  footerTagline: string;
  heroOffsets: HeroOffsets;
  services: ServiceDetail[];
}
