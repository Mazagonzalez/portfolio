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
            category: z.enum(["landing", "app", "platform", "ecommerce", "library"]),
            description: z.string().default(""),
            order: z.number(),
            year: z.number().optional(),
            role: z.string().optional(),
            url: z.url().optional(),
            repo: z.url().optional(),
            appStore: z.url().optional(),
            playStore: z.url().optional(),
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

// The text of each case study in Spanish: same file name as its project, no frontmatter
const projectsEs = defineCollection({
    loader: glob({ pattern: "*.md", base: "./src/content/projects/es" }),
    schema: z.object({}),
});

export const collections = { projects, projectsEs };
