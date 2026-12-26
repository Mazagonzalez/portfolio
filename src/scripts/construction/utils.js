export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

export const clamp = (x, min = 0, max = 1) => (x < min ? min : x > max ? max : x);
export const mix = (a, b, u) => a + (b - a) * u;
// Ease in and out
export const io = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
// Repeatable "random" number from 0 to 1
export const rnd = (n) => {
    const x = Math.sin(n * 127.1 + 31.7) * 43758.5453;
    return x - Math.floor(x);
};

export const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Same idea as useTranslations() in src/i18n, but the dictionary is only
// downloaded on the Spanish page
const dictionary = document.documentElement.lang === "es" ? (await import("@/i18n/es.json")).default : {};

export const __ = (text, params = {}) =>
    (dictionary[text] ?? text).replace(/:(\w+)/g, (match, key) => (key in params ? String(params[key]) : match));

// What the visitor already saw in this tab (read in src/layouts/construction.astro)
export const BUILT = document.documentElement.classList.contains("built");
export const MET = document.documentElement.classList.contains("met");

export const remember = (key, value) => {
    try {
        sessionStorage.setItem(`construction:${key}`, value ? "1" : "0");
    } catch {
        // Without storage the page just starts from the beginning
    }
};

// Astro renames the font families, so the real name is read from the CSS variable
export const loadFont = (font, variable) =>
    document.fonts.load(`${font} ${getComputedStyle(document.documentElement).getPropertyValue(variable)}`);
