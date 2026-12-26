// The digits of the 404 can be moved, and their cursors have opinions about it
let highest = 1;

document.querySelectorAll<HTMLElement>(".digit").forEach((digit, i) => {
    const line = digit.querySelector<HTMLElement>(".tag > span")!;
    let place = { x: 0, y: 0 };
    let press: { x: number; y: number; from: typeof place } | undefined;

    digit.addEventListener("pointerdown", (event) => {
        if (event.button !== 0) return;
        press = { x: event.clientX, y: event.clientY, from: place };
        digit.setPointerCapture(event.pointerId);
        digit.classList.add("held");
        digit.style.zIndex = String(++highest);
    });
    digit.addEventListener("pointermove", (event) => {
        if (!press) return;
        place = { x: press.from.x + event.clientX - press.x, y: press.from.y + event.clientY - press.y };
        digit.style.translate = `${place.x}px ${place.y}px`;
        if (Math.hypot(event.clientX - press.x, event.clientY - press.y) > 20) line.textContent = digit.dataset.moved!;
    });
    for (const type of ["pointerup", "pointercancel"]) {
        digit.addEventListener(type, () => {
            press = undefined;
            digit.classList.remove("held");
        });
    }

    // They come in one by one: it reads as an argument
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        digit.querySelector(".note")!.animate(
            [{ opacity: 0, translate: `${(i - 1) * 40}vw 45vh` }, { opacity: 1, translate: "0 0" }],
            { duration: 700, delay: 400 + i * 800, easing: "cubic-bezier(.2, .85, .25, 1)", fill: "backwards" },
        );
    }
});
