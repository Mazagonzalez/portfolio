import { stretchAll } from "./stretch";

const root = document.documentElement;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- a cursor brings the first words of the title ---------- */
const almost = document.querySelector<HTMLElement>(".almost")!;
const carrier = document.querySelector<HTMLElement>(".carrier")!;

if (!reduced && scrollY < 50) {
    const path = [{ transform: "translate(55vw, 70vh) rotate(7deg)" }, { transform: "translate(-1.2vw, -1vh) rotate(-1.5deg)", offset: 0.8 }, { transform: "none" }];
    const timing: KeyframeAnimationOptions = { duration: 1150, delay: 700, easing: "cubic-bezier(.3, .8, .3, 1)", fill: "backwards" };
    almost.animate(path, timing);
    carrier.animate(path.map(({ transform, offset }) => ({ transform: transform.replace(/ rotate.*/, ""), offset })), timing);
    carrier.querySelector(".tag > span")!.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, delay: 1900, fill: "backwards" });
}

/* ---------- restoring an old version ---------- */
const banner = document.querySelector<HTMLElement>(".restored p")!;
let from: HTMLElement | undefined;

function restore(version: string, button?: HTMLElement) {
    // The text changes size: whatever the visitor is reading stays in place
    const anchor = button ?? from;
    const before = anchor?.getBoundingClientRect().top ?? 0;

    if (version) root.dataset.version = version;
    else delete root.dataset.version;
    banner.hidden = !version;
    stretchAll();

    const onScreen = before > 0 && before < innerHeight;
    if (anchor && onScreen) scrollBy({ top: anchor.getBoundingClientRect().top - before, behavior: "instant" });
    if (button) from = button;
}

document.querySelectorAll<HTMLElement>("[data-restore]").forEach((button) => {
    button.hidden = false;
    button.addEventListener("click", () => restore(button.dataset.restore!, button));
});
banner.querySelector("button")!.addEventListener("click", () => {
    restore("");
    from?.focus({ preventScroll: true });
});
addEventListener("keydown", (event) => {
    const undo = event.key.toLowerCase() === "z" && (event.ctrlKey || event.metaKey);
    if (root.dataset.version && (event.key === "Escape" || undo)) restore("");
});
