// The canvas of the case studies: the team deals the screens when you arrive,
// a click moves the camera to one and, with a mouse, you can move them around.
const board = document.querySelector<HTMLElement>("#board");

if (board) {
    const view = board.querySelector<HTMLElement>(".view")!;
    const world = board.querySelector<HTMLElement>(".world")!;
    const tools = board.querySelector<HTMLElement>(".tools")!;
    const count = board.querySelector<HTMLOutputElement>("output")!;
    const frames = [...world.querySelectorAll<HTMLElement>(".frame")];
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const moved = new Map<HTMLElement, { x: number; y: number }>();
    let open = -1;

    /* ---------- camera ---------- */
    function look() {
        const frame = frames[open];
        let zoom = 1;
        let x = 0;
        let y = 0;

        if (frame) {
            const offset = moved.get(frame) ?? { x: 0, y: 0 };
            const side = view.clientWidth < 700 ? 14 : 56;
            // Room for the size label and the buttons
            const top = 20;
            const bottom = 104;
            const roomX = view.clientWidth - side * 2;
            const roomY = view.clientHeight - top - bottom;
            zoom = Math.min(roomX / frame.offsetWidth, roomY / frame.offsetHeight);
            const left = world.offsetLeft + (frame.offsetLeft + offset.x) * zoom;
            const up = world.offsetTop + (frame.offsetTop + offset.y) * zoom;
            x = side + (roomX - frame.offsetWidth * zoom) / 2 - left;
            y = top + (roomY - frame.offsetHeight * zoom) / 2 - up;
        }

        world.style.setProperty("--zoom", String(zoom));
        world.style.transform = frame ? `translate(${x}px, ${y}px) scale(${zoom})` : "";
    }

    function show(index: number) {
        const before = frames[open];
        open = index;
        frames.forEach((frame, i) => frame.classList.toggle("open", i === open));
        view.classList.toggle("near", open >= 0);
        tools.hidden = open < 0;
        count.textContent = open < 0 ? "" : `${open + 1} / ${frames.length}`;

        const image = frames[open]?.querySelector("img");
        // The big version is only downloaded for the screens that are opened
        if (image) image.sizes = `${Math.round(view.clientWidth * 0.9)}px`;
        // The focus follows the camera, and goes back to the screen when the
        // buttons disappear
        const focused = document.activeElement;
        const target = open < 0 ? tools.contains(focused) && before : world.contains(focused) && frames[open];
        if (target) target.querySelector("button")!.focus({ preventScroll: true });
        look();
        // The buttons are at the bottom: bring them into the window
        if (open >= 0) view.scrollIntoView({ block: "nearest", behavior: reduced ? "auto" : "smooth" });
    }

    const step = (by: number) => show((open + by + frames.length) % frames.length);

    tools.addEventListener("click", (event) => {
        const by = (event.target as HTMLElement).closest<HTMLElement>("[data-go]")?.dataset.go;
        if (by === "0") show(-1);
        else if (by) step(Number(by));
    });
    view.addEventListener("keydown", (event) => {
        if (open < 0) return;
        if (event.key === "Escape") show(-1);
        else if (event.key === "ArrowRight") step(1);
        else if (event.key === "ArrowLeft") step(-1);
        else return;
        event.preventDefault();
    });
    // The browser scrolls clipped content to show what gets the focus, and the
    // camera already does that
    view.addEventListener("scroll", () => view.scrollTo(0, 0));
    new ResizeObserver(() => {
        world.classList.add("still");
        look();
        requestAnimationFrame(() => world.classList.remove("still"));
    }).observe(view);

    /* ---------- open, drag and swipe ---------- */
    let press: { frame?: HTMLElement; x: number; y: number; from: { x: number; y: number }; moving: boolean } | undefined;
    let dragged = false;

    view.addEventListener("pointerdown", (event) => {
        if (event.button !== 0 || (event.target as HTMLElement).closest(".tools")) return;
        const frame = (event.target as HTMLElement).closest<HTMLElement>(".frame") ?? undefined;
        press = { frame, x: event.clientX, y: event.clientY, from: (frame && moved.get(frame)) ?? { x: 0, y: 0 }, moving: false };
        dragged = false;
    });
    addEventListener("pointermove", (event) => {
        if (!press?.frame || open >= 0 || event.pointerType !== "mouse") return;
        const x = event.clientX - press.x;
        const y = event.clientY - press.y;
        if (!press.moving && Math.hypot(x, y) < 5) return;
        press.moving = dragged = true;
        press.frame.classList.add("held");
        const place = { x: press.from.x + x, y: press.from.y + y };
        moved.set(press.frame, place);
        press.frame.style.translate = `${place.x}px ${place.y}px`;
    });
    addEventListener("pointerup", (event) => {
        if (press && open >= 0) {
            const x = event.clientX - press.x;
            if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(event.clientY - press.y)) {
                dragged = true;
                step(x < 0 ? 1 : -1);
            }
        }
        press?.frame?.classList.remove("held");
        press = undefined;
    });
    addEventListener("pointercancel", () => {
        press?.frame?.classList.remove("held");
        press = undefined;
    });
    view.addEventListener("click", (event) => {
        // A drag also ends in a click
        if (dragged) {
            dragged = false;
            return;
        }
        const target = event.target as HTMLElement;
        if (target.closest(".tools")) return;
        const index = frames.findIndex((frame) => frame.contains(target));
        show(index === open ? -1 : index);
    });

    /* ---------- the team deals the screens ---------- */
    if (!reduced) {
        board.classList.add("waiting");
        const arrive = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                arrive.disconnect();
                board.classList.remove("waiting");
                frames.forEach((frame, i) => {
                    const x = world.clientWidth / 2 - frame.offsetLeft - frame.offsetWidth / 2;
                    const y = world.clientHeight / 2 - frame.offsetTop - frame.offsetHeight / 2;
                    frame.animate(
                        [{ transform: `translate(${x}px, ${y}px) rotate(${((i * 37) % 13) - 6}deg)` }, { transform: "none" }],
                        { duration: 750, delay: 120 + i * 70, easing: "cubic-bezier(.2, .85, .25, 1)", fill: "backwards" },
                    );
                });
                board.querySelectorAll(".note").forEach((note, i) =>
                    note.animate(
                        [{ opacity: 0, translate: `${i ? "-" : ""}160px 130px` }, { opacity: 1, translate: "0 0" }],
                        { duration: 700, delay: 1050 + i * 420, easing: "cubic-bezier(.2, .85, .25, 1)", fill: "backwards" },
                    ),
                );
            },
            { threshold: 0.35 },
        );
        arrive.observe(view);
    }
}
