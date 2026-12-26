import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";
import { CAST } from "./scripts/construction/cast.js";

const team = Object.keys(CAST) as [keyof typeof CAST, ...(keyof typeof CAST)[]];

const projects = defineCollection({
    // Files starting with "_" (like _template.md) are ignored
    loader: glob({ pattern: "[^_]*.md", base: "./src/content/projects" }),
    schema: ({ image }) =>
        z.object({
            name: z.string(),
            category: z.enum(["landing", "app", "ecommerce"]),
            description: z.string().default(""),
            order: z.number(),
            year: z.number().optional(),
            role: z.string().optional(),
            url: z.url().optional(),
            repo: z.url().optional(),
            stack: z.array(z.string()),
            // First image is used as the cover and the Open Graph image
            images: z.array(image()).default([]),
            // Phone screenshots (390x844 at 2x), shown on the board with the other screenshots
            mobile: z.array(image()).default([]),
            // Brand color: top of the page, board and home dialog. The text on it is dark
            accent: z.string().default("#ffbf2b"),
            // Comments of the team on the board: who, on which of `images` (from the
            // second one, the cover is not on the board) and what. Spanish in es.json
            notes: z.array(z.object({ by: z.enum(team), on: z.number().min(2), text: z.string() })).default([]),
        }),
});

const blog = defineCollection({
    loader: glob({ pattern: "[^_]*.md", base: "./src/content/blog" }),
    schema: z.object({
        title: z.string(),
        // Shown in lists, the meta description and the Open Graph image
        description: z.string(),
        pubDate: z.coerce.date(),
        updatedDate: z.coerce.date().optional(),
        tags: z.array(z.string()).default([]),
        // Drafts are visible in `pnpm dev` but never built
        draft: z.boolean().default(false),
        // Posts drafted by the Gemini workflow (scripts/blog) get a small label
        ai: z.boolean().default(false),
    }),
});

export const collections = { projects, blog };
