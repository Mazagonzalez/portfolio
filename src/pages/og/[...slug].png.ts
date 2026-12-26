// Branded Open Graph images (1200×630), generated at build time.
// /og/index.png, /og/about.png, /og/projects.png, /og/projects/<slug>.png, … and the Spanish
// ones under /og/es/ (texts translated with src/i18n, like the pages)
import type { APIRoute, GetStaticPaths, ImageMetadata } from "astro";
import { readFile } from "node:fs/promises";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import sharp from "sharp";

import { getCaseStudies } from "@/data/projects";
import { ARROW, CAST } from "@/scripts/construction/cast.js";
import { useTranslations, defaultLocale, locales, type Locale } from "@/i18n";

interface OgPage {
    title: string;
    description: string;
    // Background
    color: string;
    // Absolute path to a screenshot. Without it, the portrait is shown
    cover?: string;
    // The cursor of the team that signs the image
    by: keyof typeof CAST;
}

// Astro keeps each image's file path in a non-enumerable `fsPath` property.
// It isn't in the public types; if it ever goes away, the image is just
// rendered without the screenshot.
const sourcePath = (image?: ImageMetadata) => (image as (ImageMetadata & { fsPath?: string }) | undefined)?.fsPath;

export const getStaticPaths = (async () => {
    const projects = await getCaseStudies();

    // Every page in one language
    const pagesIn = (locale: Locale): { slug: string; page: OgPage }[] => {
        const __ = useTranslations(locale);

        return [
            {
                slug: "index",
                page: {
                    title: "Carlos Maza",
                    description: __("Building fast, thoughtful web experiences from Barranquilla, Colombia."),
                    color: "#ffbf2b",
                    by: "Frontend",
                },
            },
            {
                slug: "about",
                page: {
                    title: `${__("Almost an")} ${__("accountant")}`,
                    description: __("From planning to study Accounting to becoming a frontend developer, almost by accident."),
                    color: "#ff9eb5",
                    by: "Junior 2023",
                },
            },
            {
                slug: "projects",
                page: {
                    title: __("All projects"),
                    description: __("Every site, app and store I have built, from a finance platform to a board game shop."),
                    color: "#a78bfa",
                    by: "Final commit",
                },
            },
            ...projects.map(({ id, data }) => ({
                slug: `projects/${id}`,
                page: {
                    title: data.name,
                    description: data.description && __(data.description),
                    color: data.accent,
                    cover: sourcePath(data.images[0]),
                    by: "Design" as const,
                },
            })),
        ];
    };

    return locales.flatMap((locale) => {
        const prefix = locale === defaultLocale ? "" : `${locale}/`;
        const __ = useTranslations(locale);
        return pagesIn(locale).map(({ slug, page }) => ({ params: { slug: `${prefix}${slug}` }, props: { page, name: __(page.by) } }));
    });
}) satisfies GetStaticPaths;

// Minimal element helper: satori takes React-like { type, props } objects
type Node = { type: string; props: Record<string, unknown> };
const el = (type: string, style: Record<string, unknown>, children?: unknown, props = {}): Node => ({
    type,
    props: { style, children, ...props },
});

const font = async (name: string, weight: 500 | 800) => ({
    name,
    data: await readFile(`node_modules/@fontsource/${name.toLowerCase()}/files/${name.toLowerCase()}-latin-${weight}-normal.woff`),
    weight,
    style: "normal" as const,
});
const fonts = Promise.all([font("Anybody", 800), font("Onest", 500)]);

// Long texts would run over the picture
const truncate = (text: string, max: number) =>
    text.length > max ? `${text.slice(0, max).replace(/\s+\S*$/, "")}…` : text;

const toDataUrl = (data: Buffer, type = "png") => `data:image/${type};base64,${data.toString("base64")}`;

// The top-left corner is where screenshots have the logo and headline
const picture = (path: string) =>
    sharp(path).resize(1120, 700, { fit: "cover", position: "left top" }).png().toBuffer().then((data) => toDataUrl(data));

// The drawing is black on white: multiplied, the paper takes the color behind it
const portrait = async (color: string) => {
    const ink = await sharp("src/assets/profile/avatar-ink.webp").resize(720, 720).flatten({ background: "#fff" }).toBuffer();
    return toDataUrl(await sharp({ create: { width: 720, height: 720, channels: 3, background: color } }).composite([{ input: ink, blend: "multiply" }]).png().toBuffer());
};

async function render({ title, description, color, cover, by }: OgPage, name: string) {
    // As big as the longest word and the number of lines (one per word) allow
    const words = title.split(" ");
    const size = Math.min(150, 900 / Math.max(...words.map((word) => word.length)), 300 / words.length);

    const tree = el("div", {
        width: 1200,
        height: 630,
        display: "flex",
        position: "relative",
        overflow: "hidden",
        backgroundColor: color,
        fontFamily: "Onest",
        color: "#1b1030",
    }, [
        el("div", {
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: 650,
            padding: "56px 0 56px 60px",
        }, [
            el("span", { fontFamily: "Anybody", fontWeight: 800, fontSize: size, lineHeight: 0.95, letterSpacing: "-0.025em" }, title),
            el("div", { display: "flex", flexDirection: "column", gap: 20, fontSize: 30, lineHeight: 1.35 }, [
                description && el("span", {}, truncate(description, 120)),
                el("span", { fontSize: 24 }, "amg-devel.vercel.app"),
            ]),
        ]),

        cover
            ? el("img", { position: "absolute", left: 730, top: 90, width: 720, height: 450, borderRadius: 18 }, undefined, { src: await picture(cover) })
            : el("img", { position: "absolute", left: 750, top: 120, width: 390, height: 390, borderRadius: 32 }, undefined, {
                src: await portrait(color === "#ffbf2b" ? "#ff9eb5" : "#ffbf2b"),
            }),

        // The cursor
        el("img", { position: "absolute", left: 905, top: 470, width: 46, height: 46 }, undefined, {
            src: toDataUrl(Buffer.from(ARROW.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ').replaceAll("currentColor", CAST[by])), "svg+xml"),
        }),
        el("span", {
            position: "absolute",
            left: 940,
            top: 510,
            padding: "10px 20px 12px",
            borderRadius: "5px 24px 24px 24px",
            border: "3px solid #fff",
            backgroundColor: CAST[by],
            color: "#fff",
            fontSize: 28,
        }, name),
    ]);

    const svg = await satori(tree as never, { width: 1200, height: 630, fonts: await fonts });
    return new Resvg(svg, { fitTo: { mode: "width", value: 1200 } }).render().asPng();
}

export const GET: APIRoute = async ({ props }) => {
    const png = await render(props.page as OgPage, props.name);

    return new Response(new Uint8Array(png), {
        headers: { "Content-Type": "image/png" },
    });
};
