/** Everything but the name is optional; partners saved before the later fields existed don't have them at all. */
export interface Affiliation {
  name: string;
  url: string | null;
  description?: string;
  code?: string;
  imageUrl?: string | null;
  imageAlt?: string;
}

/**
 * Built-in default copy for editable pages. The admin (Pages) overrides any field; when the API
 * has nothing saved, or is unreachable, the site shows these. Reviews and affiliations default
 * to empty on purpose: we never invent testimonials or partner logos.
 */
export interface PageContent {
  home: { heroEyebrow: string; heroTitle: string; heroText: string };
  menu: { intro: string };
  story: { headline: string; paragraphs: string[]; imageUrl: string | null; imageAlt: string };
  reviews: { intro: string; links: { platform: string; url: string }[] };
  contact: { intro: string };
  footer: { tagline: string; bottomNote: string };
  affiliations: { intro: string; items: Affiliation[] };
}
export type PageKey = keyof PageContent;

export const defaultContent: PageContent = {
  home: {
    heroEyebrow: "Maharashtra · Gujarat",
    heroTitle: "Home cooking, from two kitchens of India",
    heroText: "Misal pav, dhokla, puran poli and more, made fresh each day. Order online and pick up when it’s ready.",
  },
  menu: { intro: "Sample dishes with placeholder descriptions and prices. Add items to your cart to order for pickup." },
  story: {
    headline: "Cooked the way it is at home",
    imageUrl: null, // null: use the picture that ships with the website
    imageAlt: "",
    paragraphs: [
      "Shree Foods began with a simple idea: the food of Maharashtra and Gujarat deserves a place at your table, made with patience and without shortcuts.",
      "Our spice blends are ground in small batches, our dhokla is steamed fresh each morning, and every pav is buttered to order. These are the dishes we grew up eating, served the way we remember them.",
    ],
  },
  reviews: { intro: "What our guests say. We read every review.", links: [] },
  contact: { intro: "Visit us, call ahead, or send an email." },
  footer: { tagline: "Maharashtrian and Gujarati home cooking, made fresh daily.", bottomNote: "" },
  affiliations: { intro: "Organisations and partners we’re proud to work with.", items: [] },
};
