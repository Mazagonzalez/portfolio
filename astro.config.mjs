// @ts-check
import { defineConfig, envField, fontProviders } from 'astro/config';

import sitemap from "@astrojs/sitemap";
import vercel from "@astrojs/vercel";

// https://astro.build/config
export default defineConfig({
  site: "https://amg-devel.vercel.app",

  // Pages stay static; only routes with `prerender = false` (the 404, which
  // picks its language from the URL, and what I'm listening to) run as Vercel
  // functions
  adapter: vercel(),

  env: {
    schema: {
      // Optional: without them the music room only shows its own songs
      SPOTIFY_CLIENT_ID: envField.string({ context: "server", access: "secret", optional: true }),
      SPOTIFY_CLIENT_SECRET: envField.string({ context: "server", access: "secret", optional: true }),
      SPOTIFY_REFRESH_TOKEN: envField.string({ context: "server", access: "secret", optional: true }),
    },
  },

  // Pages of the previous designs
  redirects: {
    "/skills": "/#skills",
    "/es/skills": "/es#skills",
    "/blog": "/",
    "/blog/behind-the-scenes-of-this-portfolio": "/",
    "/blog/morphing-cards-shared-element-transitions-in-astro": "/",
    "/es/blog": "/es",
    "/es/blog/behind-the-scenes-of-this-portfolio": "/es",
    "/es/blog/morphing-cards-shared-element-transitions-in-astro": "/es",
  },

  // Pages are downloaded when a link is hovered or focused, so the click
  // navigates right away
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },

  // English lives at the root and Spanish under /es (texts in src/i18n)
  i18n: {
    locales: ["en", "es"],
    defaultLocale: "en",
    routing: { prefixDefaultLocale: false },
  },

  integrations: [
    sitemap({
      // hreflang alternates between /about and /es/about
      i18n: { defaultLocale: "en", locales: { en: "en-US", es: "es-CO" } },
    }),
  ],

  // Fonts are downloaded at build time and served from this domain (no
  // render-blocking request to Google), with a metric-matched fallback
  fonts: [
    // Anybody needs its width axis: the name stretches while you scroll,
    // and the titles of the other pages fill the line
    {
      provider: fontProviders.google(),
      name: "Anybody",
      cssVariable: "--font-anybody",
      weights: ["100 900"],
      styles: ["normal"],
      subsets: ["latin"],
      fallbacks: ["sans-serif"],
      options: { experimental: { variableAxis: { wdth: [["50", "150"]] } } },
    },
    {
      provider: fontProviders.google(),
      name: "Onest",
      cssVariable: "--font-onest",
      weights: ["400 700"],
      styles: ["normal"],
      subsets: ["latin"],
      fallbacks: ["sans-serif"],
    },
    {
      provider: fontProviders.google(),
      name: "Spline Sans Mono",
      cssVariable: "--font-spline-mono",
      weights: [400, 600],
      styles: ["normal"],
      subsets: ["latin"],
      fallbacks: ["monospace"],
    },
  ],

  server: {
    host: true,
  },
});