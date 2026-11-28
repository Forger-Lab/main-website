export const AUDIT_EMAIL = "saboor@solvolab.com";
export const CONTACT_PHONE_DISPLAY = "+1 (307) 443-5744";
export const CONTACT_PHONE_TEL = "+13074435744";
export const WHATSAPP_URL = "https://wa.me/13074435744";
export const LINKEDIN = "https://www.linkedin.com/company/110093159";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.solvolab.com").replace(/\/+$/, "");
export const SITE_NAME = "SolvoLab";
export const SITE_TAGLINE = "Reliable systems for business growth";
export const SITE_DESCRIPTION =
  "SolvoLab is a business growth and scaling consultancy powered by technology, AI, and execution. We identify what is holding your business back and build the systems required to move forward.";
export const SITE_LOGO_PATH = "/brand/original/lockup.png";
export const SITE_MARK_PATH = "/brand/original/mark.png";
export const SITE_LAST_MODIFIED = "2026-11-28";
export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_ID || "G-TF9M22BP03";
export const AHREFS_ANALYTICS_KEY = process.env.NEXT_PUBLIC_AHREFS_KEY || "GxuSi0MN74HYlQQLdT0WtA";

export const STAGES = [
  { key: "attract", label: "Attract", verb: "Get found" },
  { key: "capture", label: "Capture", verb: "Catch every enquiry" },
  { key: "convert", label: "Convert", verb: "Turn interest into sales" },
  { key: "automate", label: "Automate", verb: "Lose the busywork" },
  { key: "understand", label: "Understand", verb: "See what's working" },
] as const;
