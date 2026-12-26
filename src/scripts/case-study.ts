// Stretches the big names until they fill the line, like the one on the home
// page: the font has a width axis from 50 to 150.
const names = [...document.querySelectorAll<HTMLElement>(".stretch")];

function stretch(name: HTMLElement) {
    const text = name.firstElementChild as HTMLElement;
    const room = name.clientWidth;
    const tallest = parseFloat(getComputedStyle(name).getPropertyValue("--tallest")) * innerHeight;
    const set = (size: number, width: number) => {
        name.style.fontSize = `${size}px`;
        name.style.fontStretch = `${width}%`;
    };

    name.classList.add("measuring");
    // As wide as possible at full height; if it doesn't fit, narrower letters
    // down to 100, and only then smaller ones
    let [low, high] = [100, 150];
    set(tallest, low);
    if (text.offsetWidth > room) set((tallest * room) / text.offsetWidth, low);
    else {
        for (let i = 0; i < 8; i++) {
            const middle = (low + high) / 2;
            set(tallest, middle);
            if (text.offsetWidth > room) high = middle;
            else low = middle;
        }
        set(tallest, low);
    }
    name.classList.remove("measuring");
}

const all = () => names.forEach(stretch);
document.fonts.ready.then(all);
let width = innerWidth;
addEventListener("resize", () => {
    // Phones also fire this when the address bar hides
    if (innerWidth !== width) all();
    width = innerWidth;
});

// The cover of the next project becomes the cover of the page it opens
document.querySelector(".next")?.addEventListener("click", () => {
    document.documentElement.classList.add("leaving");
});
addEventListener("pageshow", () => document.documentElement.classList.remove("leaving"));
