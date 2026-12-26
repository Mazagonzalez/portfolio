// Stretches the big titles until they fill the line, like the name on the home
// page: the font has a width axis from 50 to 150.
const titles = [...document.querySelectorAll<HTMLElement>(".stretch")];

function stretch(title: HTMLElement) {
    const text = title.firstElementChild as HTMLElement;
    const room = title.clientWidth;
    const tallest = parseFloat(getComputedStyle(title).getPropertyValue("--tallest")) * innerHeight;
    const set = (size: number, width: number) => {
        title.style.fontSize = `${size}px`;
        title.style.fontStretch = `${width}%`;
    };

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
}

export const stretchAll = () => titles.forEach(stretch);

document.fonts.ready.then(stretchAll);
let width = innerWidth;
addEventListener("resize", () => {
    // Phones also fire this when the address bar hides
    if (innerWidth !== width) stretchAll();
    width = innerWidth;
});
