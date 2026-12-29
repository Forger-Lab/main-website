// Inlined at build time by integrations/site.ts
declare const __SITE_URL__: string;
declare const __GA_ID__: string;
declare const __AHREFS_KEY__: string;
declare const __TURNSTILE_SITE_KEY__: string;

declare namespace App {
  interface Locals {
    /** Set by src/middleware.ts once the request's Turnstile token has been verified. */
    turnstileVerified?: boolean;
  }
}
