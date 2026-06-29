// Central place for site-wide info used across SEO, navbar, footer, etc.
export const siteConfig = {
  name: "Synapse",
  tagline: "Where AI ideas connect",
  description:
    "Synapse is a modern community blog about artificial intelligence — tutorials, deep dives, news and opinions written by the people who build with AI.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  keywords: [
    "AI blog",
    "artificial intelligence",
    "machine learning",
    "LLM",
    "deep learning",
    "AI tutorials",
    "generative AI",
  ],
  // Update these to your real handles once you have them.
  social: {
    twitter: "@synapse",
  },
};

export type SiteConfig = typeof siteConfig;
