// Shared by the app and prerenderer so visitors and search engines read the same policies.
export const SUPPORT_EMAIL = "hello@useaiblocks.com";
export const OPERATOR = "Kevin Mark";
export const POLICY_DATE = "5 November 2026";
// Public profiles for AI Blocks, listed once here. Each one goes into the site's structured data (Organization sameAs) and
// the footer. Add only real, confirmed profiles, for example { label: "YouTube", url: "https://www.youtube.com/@name" }.
// The GitHub repository is the public source of this site, so it is a confirmed profile. Add social handles once confirmed.
export const SOCIAL_PROFILES = [
  { label: "LinkedIn", url: "https://www.linkedin.com/company/145360299/" },
  { label: "GitHub", url: "https://github.com/KevCode-Absurd/ai-building-blocks" },
];
// Other names people type for AI Blocks. Search engines read them from the Organization and WebSite structured data,
// so a search for "use ai blocks" or "useaiblocks" finds this site rather than other products with "AI blocks" features.
export const BRAND_ALTERNATE_NAMES = ["Use AI Blocks", "useaiblocks", "useaiblocks.com"];
// One line on what AI Blocks is, used in the Organization structured data.
export const BRAND_DESCRIPTION = "AI Blocks (useaiblocks.com) makes a free library of AI skills, workflows, prompts and minds, and Atlas AI, an AI operating system that runs the daily checks of D2C brands and the agencies that run their ads.";
export const emailLink = (subject = "AI Blocks support") => `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}`;

// Navigation needs names and addresses, not the full policy documents.
export const INFO_PAGES = [
  {
    "path": "/support",
    "label": "Help & contact"
  },
  {
    "path": "/about",
    "label": "About AI Blocks"
  },
  {
    "path": "/privacy",
    "label": "Privacy policy"
  },
  {
    "path": "/terms",
    "label": "Terms of service"
  },
  {
    "path": "/cookies",
    "label": "Cookies & storage"
  },
  {
    "path": "/ai-disclaimer",
    "label": "AI disclaimer"
  }
];
export const infoPage = path => INFO_PAGES.find(page => page.path === path);
