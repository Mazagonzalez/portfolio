// The cover of the project becomes the cover of the case study it opens
const covers = document.querySelectorAll<HTMLElement>(".row:not([target]) .cover");

covers.forEach((cover) =>
    cover.closest(".row")!.addEventListener("click", () => {
        covers.forEach((other) => (other.style.viewTransitionName = other === cover ? "cover" : ""));
    }),
);
addEventListener("pageshow", () => covers.forEach((cover) => (cover.style.viewTransitionName = "")));
