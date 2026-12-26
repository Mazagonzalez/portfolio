import "./stretch";

// The cover of the next project becomes the cover of the page it opens
document.querySelector(".next")?.addEventListener("click", () => {
    document.documentElement.classList.add("leaving");
});
addEventListener("pageshow", () => document.documentElement.classList.remove("leaving"));
