// Site-wide, non-section-specific content: identity, navigation, SEO metadata, and
// every fact that is still unconfirmed. See `.claude/skills/sos-content-accuracy` for
// the rules behind every field here — especially which ones must stay `null`/"draft"
// until the user supplies a real value.

export type DraftStatus = "draft" | "verified";

export interface NavItem {
  label: string;
  href: string;
}

export const site = {
  name: "SOS: COMMUNITY APP",
  shortName: "SOS",
  brandStatement:
    "SOS: COMMUNITY APP — Connecting communities to faster, more coordinated emergency response.",

  nav: [
    { label: "About", href: "/#about" },
    { label: "Features", href: "/#features" },
    { label: "How It Works", href: "/#how-it-works" },
    { label: "How to Register", href: "/#register" },
    { label: "Materials", href: "/materials" },
    { label: "FAQs", href: "/#faq" },
  ] satisfies NavItem[],

  bookDemoCta: { label: "Book Demo", href: "/book-demo" } satisfies NavItem,

  // Contact details remain unconfirmed; legal pages use local routes.
  contact: {
    email: null as string | null,
    status: "draft" as DraftStatus,
  },
  legal: {
    privacyUrl: "/privacy-policy",
    termsUrl: "/terms-of-service",
  },

  // Coverage/availability is unconfirmed. Keep this as the single source of the
  // placeholder wording so FAQ and the register section stay consistent.
  availability: {
    status: "draft" as DraftStatus,
    text: "Availability details will be announced by the program administrators.",
  },

  // Approved disclaimer copy — do not reword. Short form goes under hero/final CTAs;
  // full form goes in the footer and FAQ.
  disclaimer: {
    short:
      "For immediate, life-threatening emergencies, call your local emergency hotline.",
    full:
      "For immediate, life-threatening emergencies, call your local emergency hotline. SOS: COMMUNITY APP supports community reporting and coordination and is not a guaranteed substitute for established emergency services.",
  },

  seo: {
    title: "SOS: COMMUNITY APP — Connecting Communities to Faster, Coordinated Response",
    description:
      "SOS: COMMUNITY APP helps communities report emergencies and public concerns through a coordinated reporting and response platform.",
    ogImage: "/brand/og-image.jpg", // generated from assets/brand-raw/og-image.png if supplied
  },
} as const;
