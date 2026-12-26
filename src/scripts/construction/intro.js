import { $, $$, __, clamp, loadFont, remember, rnd } from "./utils.js";

/* ---------- the meeting: the team plans the site before building it ---------- */
export function playIntro({ cursorEl, setDone }) {
    const box = $("#plan"),
        lock = [$("main"), $("#dev"), $("#psst")];
    const RED = "#E0184F",
        W = () => innerWidth,
        H = () => innerHeight,
        small = () => W() < 900;
    const FRAME = "M10 4H90a6 6 0 0 1 6 6V120a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6V10a6 6 0 0 1 6-6Z";
    const PLANS = [
        [__("Home"), [FRAME, "M14 78H74", "M14 88H60", "M14 102H44V114H14Z"]],
        [
            __("Projects"),
            [
                FRAME,
                "M14 16H54V56H14Z",
                "M60 16H86V34H60Z",
                "M60 40H86V56H60Z",
                "M14 64H34V84H14Z",
                "M40 64H60V84H40Z",
                "M66 64H86V84H66Z",
                "M14 92H86V112H14Z",
            ],
        ],
        [__("Skills"), [FRAME, "M14 20H56", "M14 46H138"]],
        [__("Experience"), [FRAME, "M18 16V114", "M18 28H48", "M34 52H64", "M50 76H86", "M62 100H86"]],
        [__("Contact"), [FRAME, ["M50 12V118", RED], ["M12 65H88", RED], "M34 70H90V92H34Z"]],
    ];
    const list = $("ol", box),
        title = $("h2", box),
        NAME = __("Carlos’s portfolio");
    list.innerHTML = PLANS.map(
        ([n, p], i) =>
            `<li><svg viewBox="0 0 100 130" aria-hidden="true">${p.map((d) => (Array.isArray(d) ? `<path d="${d[0]}" style="stroke:${d[1]};stroke-width:1.6"/>` : `<path d="${d}"/>`)).join("")}${i ? "" : '<text x="50" y="44">Carlos</text>'}</svg><span>${n}</span></li>`,
    ).join("");
    const boards = $$("li", list).map((el) => {
        const p = $$("path", el).map((e) => ({ e, n: e.getTotalLength() }));
        p.forEach((q) => {
            q.e.style.strokeDasharray = q.n + " " + (q.n + 9);
            q.e.style.strokeDashoffset = q.n + 4;
        });
        return { el, svg: $("svg", el), p, sum: p.reduce((a, q) => a + Math.sqrt(q.n) * 8, 0) };
    });
    /* draws up to u and returns where the tip is */
    const sketch = (b, u) => {
        let left = u * b.sum,
            tip = null;
        b.el.classList.toggle("on", u > 0);
        for (const q of b.p) {
            const w = Math.sqrt(q.n) * 8,
                k = clamp(left / w);
            q.e.style.strokeDashoffset = k ? q.n * (1 - k) : q.n + 4;
            if (left > 0) tip = q.e.getPointAtLength(q.n * k);
            left -= w;
        }
        b.el.classList.toggle("full", u >= 1);
        const r = b.svg.getBoundingClientRect(),
            z = r.width / 100;
        return tip && { x: r.left + tip.x * z, y: r.top + tip.y * z };
    };

    const crew = [
            "Design",
            "Frontend",
            "Coffee",
            "Backend",
            "Meetings",
            "QA",
            "The client",
            "Junior 2023",
            "Final commit",
            "Copy",
            ...(small() ? [] : ["3 a.m.", "Animations"]),
        ].map((n, i) => {
            const el = cursorEl(n);
            box.append(el);
            return { n, el, say: $("i", el), i, x: 0, y: 0, v: 6 };
        }),
        N = crew.length;
    crew.forEach((c) => {
        const a = (c.i / N) * 6.283 - 1.4;
        c.x = W() / 2 + Math.cos(a) * W() * 0.8;
        c.y = H() / 2 + Math.sin(a) * H() * 0.9;
    });
    const by = (n) => crew.find((c) => c.n === n);
    let round = true,
        gone = false;
    const under = () => {
        const r = list.getBoundingClientRect();
        return r.bottom + (small() ? 14 : 16);
    };
    const home = (c) => {
        if (gone && c.n !== "Meetings") return c.away;
        if (round) {
            const a = (c.i / N) * 6.283 - 1.4;
            return {
                x: clamp(W() / 2 - 40 + Math.cos(a) * W() * (small() ? 0.36 : 0.33), 12, W() - 124),
                y: H() * 0.5 + Math.sin(a) * H() * 0.33,
            };
        }
        if (small() && H() < 740) return { x: 16 + (c.i * (W() - 44)) / (N - 1), y: H() - 42 + (c.i % 2) * 8 };
        if (small()) {
            const y = under() + 152,
                g = Math.min(46, (H() - 44 - y) / 3);
            return { x: 14 + ((c.i % 3) * (W() - 20)) / 3, y: y + Math.floor(c.i / 3) * g };
        }
        return { x: W() * 0.05 + (c.i * (W() * 0.95 - 375)) / (N - 1), y: H() * (c.i % 2 ? 0.9 : 0.81) };
    };
    const spot = (k, duo) =>
        round
            ? { x: W() / 2 - (small() ? 120 : 130) + k * 40, y: H() * 0.44 + k * 76 }
            : small()
              ? { x: 18 + k * 46, y: under() + k * 74 }
              : { x: W() / 2 + (duo ? (k ? 20 : -330) : -130), y: under() + 18 };
    const below = (i) => {
        const r = boards[i].el.getBoundingClientRect();
        return { x: clamp(r.left + r.width * 0.06, 12, W() - 260), y: r.bottom + 10 };
    };

    const S = [
        { w: "Meetings", t: __("Five-minute meeting"), ms: 1500, hold: 1 },
        { w: "Coffee", t: __("The last one took three hours"), ms: 1600, k: 1 },
        { w: "Design", t: __("Carlos needs a portfolio"), ms: 1700, plan: true },
        { w: "Frontend", d: 0, t: __("First, the name. Giant"), ms: 1600, hold: 1 },
        {
            w: "The client",
            t: __("Bigger"),
            ms: 1300,
            to: () => {
                const r = boards[0].svg.getBoundingClientRect();
                return { x: r.left + r.width * 0.4, y: r.top + r.height * 0.5 };
            },
            on: () => boards[0].el.classList.add("grow"),
        },
        { w: "Backend", d: 1, t: __("Here, the seven projects"), ms: 1400 },
        { w: "Junior 2023", d: 2, t: __("Skills, all on one line"), ms: 1400 },
        { w: "Copy", d: 3, t: __("Experience, from 2023 on"), ms: 1400 },
        { w: "Final commit", d: 4, t: __("Contact, with the email centered"), ms: 2300 },
        { w: "QA", t: __("What if something breaks?"), ms: 1500, duo: 1, hold: 1 },
        { w: "Backend", t: __("We say it was on purpose"), ms: 2000, k: 1, duo: 1 },
        { w: "Junior 2023", t: __("What if I type “order 66” in the chat?"), ms: 2100, duo: 1, hold: 1 },
        {
            w: "Final commit",
            t: __("Don’t you dare"),
            ms: 1700,
            k: 1,
            duo: 1,
            on: () =>
                crew.forEach(
                    (c) =>
                        c.n !== "Junior 2023" &&
                        c.el.animate([{ translate: "0 0" }, { translate: "0 -16px" }, { translate: "0 0" }], {
                            duration: 300,
                            delay: c.i * 18,
                            easing: "ease-out",
                        }),
                ),
        },
        { w: "Meetings", t: __("Great. Who writes the CSS?"), ms: 1700, hold: 1 },
        {
            w: "Meetings",
            t: __("Hello?"),
            ms: 1300,
            on: () => {
                gone = true;
                crew.forEach((c) => {
                    const a = (c.i / N) * 6.283 + 0.4;
                    c.away = { x: W() / 2 + Math.cos(a) * W() * 0.85, y: H() / 2 + Math.sin(a) * H() * 0.95 };
                    c.v = 3.6 + rnd(c.i) * 2.4;
                });
            },
        },
    ];
    let k = -1,
        t0 = 0,
        cur = null,
        over = false,
        last = performance.now();
    const hush = (c) => {
        c.el.classList.remove("talk", "note");
        c.at = null;
        c.end = 0;
    };
    const speak = (s) => {
        const c = by(s.w);
        c.say.textContent = s.t;
        c.el.classList.add("talk");
        c.end = k + (s.hold || 0);
        c.el.classList.toggle("note", s.d !== undefined);
        if (s.d !== undefined) {
            c.end = small() ? (s.d === 4 ? k : k + 1) : 8;
            c.at = () => (small() ? spot(s.d % 2) : below(s.d));
        } else c.at = s.to || (() => spot(s.k || 0, s.duo));
    };
    const settle = () => {
        if (!cur) return;
        const s = S[k];
        if (s.d !== undefined && !cur.spoke) {
            sketch(boards[s.d], 1);
            cur.spoke = true;
            by(s.w).pen = null;
            speak(s);
        }
        if (s.plan) title.textContent = NAME;
    };
    function next() {
        settle();
        k++;
        if (k >= S.length) {
            end();
            return;
        }
        const s = S[k];
        crew.forEach((c) => {
            if (c.end < k && c.at && !(c.n === s.w && s.d === undefined)) hush(c);
        });
        cur = { spoke: false };
        t0 = performance.now();
        if (s.plan) {
            round = false;
            box.classList.add("board");
        }
        if (s.d === undefined) {
            speak(s);
            cur.spoke = true;
        }
        if (s.on) s.on();
    }
    /* whoever asks for the ending without watching gets booed */
    const BOO = {
        Design: __("So boring"),
        Frontend: __("I spent three days centering that"),
        Coffee: __("Zzz"),
        Backend: __("Boooo"),
        Meetings: __("Booo!"),
        QA: __("Reporting a lack of patience"),
        "The client": __("Finally, someone serious"),
        "Junior 2023": __("I wanted to see it"),
        "Final commit": __("Booooooo"),
        Copy: __("And I wrote all those jokes"),
        "3 a.m.": __("Zzzzzz"),
        Animations: __("What about me?"),
    };
    let boo = false;
    const tomato = (c, i) => {
        const el = document.createElement("div");
        el.className = "tom";
        const n = 18,
            P = Array.from({ length: n }, (_, j) => {
                const g = (j / n) * 6.283 + rnd(i * 9 + j) * 0.16,
                    r = j % 2 ? 19 + rnd(i * 4 + j) * 5 : 33 + rnd(i * 7 + j) * 19;
                return [50 + Math.cos(g) * r, 50 + Math.sin(g) * r];
            }),
            M = (j) => {
                const p = P[j % n],
                    q = P[(j + 1) % n];
                return ((p[0] + q[0]) / 2).toFixed(1) + " " + ((p[1] + q[1]) / 2).toFixed(1);
            };
        const shape =
                "M" +
                M(n - 1) +
                P.map((p, j) => "Q" + p[0].toFixed(1) + " " + p[1].toFixed(1) + " " + M(j)).join("") +
                "Z",
            blobs = [0, 1, 2, 3]
                .map((j) => {
                    const g = rnd(i * 13 + j) * 6.283,
                        r = 50 + rnd(i + j * 5) * 12;
                    return `<circle cx="${50 + Math.cos(g) * r}" cy="${50 + Math.sin(g) * r}" r="${2 + rnd(i * 2 + j) * 3}"/>`;
                })
                .join("");
        el.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><g class="ball"><circle cx="50" cy="50" r="15" fill="#D8231B"/><path d="M50 40l-9-6 7 1 2-6 2 6 7-1z" fill="#2F7A2C"/></g><g class="sp" fill="#D8231B"><path d="${shape}"/>${blobs}<path d="M44 66h7v${22 + rnd(i) * 22}a3.5 3.5 0 0 1-7 0z"/><g fill="#FFC9A8"><circle cx="43" cy="44" r="2.4"/><circle cx="56" cy="47" r="2.4"/><circle cx="48" cy="57" r="2.4"/></g></g></svg>`;
        box.append(el);
        const m = small(),
            x = W() * (m ? (i % 2 ? 0.24 : 0.76) : [0.2, 0.78, 0.44, 0.9, 0.1, 0.6, 0.32, 0.7][i % 8]),
            y = H() * (m ? 0.13 + 0.125 * i - 0.06 : [0.3, 0.66, 0.86, 0.32, 0.62, 0.12, 0.6, 0.9][i % 8]),
            mx = (c.x + x) / 2,
            my = Math.max(50, Math.min(c.y, y) - H() * 0.16);
        el.animate(
            [
                { transform: `translate(${c.x}px,${c.y}px) scale(.7)`, easing: "cubic-bezier(.2,.6,.6,1)" },
                {
                    transform: `translate(${mx}px,${my}px) scale(1.5) rotate(200deg)`,
                    easing: "cubic-bezier(.5,0,.9,.6)",
                },
                { transform: `translate(${x}px,${y}px) scale(1) rotate(360deg)` },
            ],
            { duration: 480, fill: "forwards" },
        ).onfinish = () => {
            el.classList.add("hit");
            $("svg", el).animate([{ scale: 0.4 }, { scale: 1.25, offset: 0.5 }, { scale: 1 }], { duration: 200 });
        };
    };
    function jeer() {
        boo = true;
        box.classList.remove("board");
        box.classList.add("boo");
        crew.forEach((c, j) => {
            c.pen = c.go = null;
            c.v = 9;
            c.end = 99;
            c.el.classList.remove("note", "talk");
            const cols = small() ? 2 : 4,
                rows = Math.ceil(N / cols),
                x = j % cols,
                y = Math.floor(j / cols),
                q = [(rnd(j + 4) - 0.5) * (small() ? 14 : 60), (rnd(j + 9) - 0.5) * (small() ? 16 : 50)];
            c.at = () => ({
                x:
                    (small() ? 14 : W() * 0.07) +
                    x * (W() * (small() ? 0.49 : 0.235)) +
                    q[0] * (small() && !x ? 0.4 : 1),
                y: H() * (small() ? 0.1 : 0.16) + (y * H() * (small() ? 0.8 : 0.76)) / rows + q[1],
            });
            setTimeout(
                () => {
                    if (over) return;
                    c.say.textContent = BOO[c.n];
                    c.el.classList.add("talk");
                },
                160 + rnd(j + 2) * 420,
            );
        });
        crew.filter((c) => c.n !== "The client")
            .slice(0, small() ? 6 : 8)
            .forEach((c, i) =>
                setTimeout(
                    () => {
                        if (!over) tomato(c, i + 1);
                    },
                    700 + i * (small() ? 820 : 620),
                ),
            );
        setTimeout(reveal, 6500);
    }
    const reveal = () => {
        if (over) return;
        setDone(true, 0);
        end();
    };
    function tick(ts) {
        if (over) return;
        const dt = Math.min(0.05, (ts - last) / 1000);
        last = ts;
        if (scrollY > 40) {
            end(true);
            return;
        }
        if (k >= 0 && !boo) {
            const s = S[k],
                t = ts - t0;
            if (s.plan) title.textContent = NAME.slice(0, Math.ceil(clamp((t - 150) / 750) * NAME.length));
            if (s.d !== undefined && !cur.spoke) {
                const u = clamp((t - 260) / 760),
                    c = by(s.w);
                c.pen = sketch(boards[s.d], u);
                if (!c.pen) {
                    const r = boards[s.d].svg.getBoundingClientRect();
                    c.go = { x: r.left + r.width * 0.1, y: r.top + r.height * 0.03 };
                } else c.go = null;
                if (u >= 1) {
                    cur.spoke = true;
                    c.pen = null;
                    c.go = null;
                    speak(s);
                }
            }
            if (t > s.ms) next();
        }
        if (over) return;
        for (const c of crew) {
            const q = c.pen || c.go || (c.at ? c.at() : home(c)),
                m = 1 - Math.exp(-dt * (c.pen ? 40 : c.go ? 16 : c.v));
            c.x += (q.x - c.x) * m;
            c.y += (q.y - c.y) * m;
            const b = c.pen ? 0 : 1;
            c.el.style.transform = `translate(${(c.x + Math.sin(ts / 620 + c.i * 2) * 3 * b).toFixed(1)}px,${(c.y + Math.cos(ts / 540 + c.i * 3) * 3 * b).toFixed(1)}px)`;
        }
        requestAnimationFrame(tick);
    }
    function end(now) {
        if (over) return;
        over = true;
        remember("met", true);
        lock.forEach((e) => (e.inert = false));
        if (now) {
            box.remove();
            return;
        }
        box.animate([{ clipPath: "inset(0)" }, { clipPath: "inset(0 0 100% 0)" }], {
            duration: 620,
            easing: "cubic-bezier(.7,0,.2,1)",
            fill: "forwards",
        }).onfinish = () => box.remove();
    }
    /* people in a hurry move on with a click, the wheel or space; the talk keeps its order */
    let wl = 0,
        wa = 0;
    const push = () => {
        if (k >= 0 && !boo) next();
    };
    addEventListener(
        "wheel",
        (e) => {
            if (over || e.ctrlKey) return;
            e.preventDefault();
            const t = performance.now(),
                fresh = t - wl > 170 || t - wa > 750;
            wl = t;
            if (fresh && e.deltaY > 0 && t - wa > 320) {
                wa = t;
                push();
            }
        },
        { passive: false },
    );
    let ty = null;
    addEventListener(
        "touchstart",
        (e) => {
            ty = e.touches[0].clientY;
        },
        { passive: true },
    );
    addEventListener(
        "touchmove",
        (e) => {
            if (over) return;
            if (e.cancelable) e.preventDefault();
            if (ty !== null && ty - e.touches[0].clientY > 36) {
                ty = null;
                push();
            }
        },
        { passive: false },
    );
    box.addEventListener("click", (e) => {
        if (e.target.closest("a")) return;
        const b = e.target.closest("button");
        if (boo) reveal();
        else if (b && b.matches(".seen")) jeer();
        else if (b) end();
        else push();
    });
    addEventListener(
        "keydown",
        (e) => {
            if (over || e.ctrlKey || e.metaKey || e.altKey || /^(F[0-9]+|Tab|Shift)$/.test(e.key)) return;
            if (e.target.closest && e.target.closest("#plan :is(a,button)") && /^( |Enter)$/.test(e.key)) {
                e.stopImmediatePropagation();
                return;
            }
            e.preventDefault();
            e.stopImmediatePropagation();
            if (e.key === "Escape") boo ? reveal() : end();
            else if (/^( |Enter|ArrowDown|ArrowRight|PageDown)$/.test(e.key)) push();
        },
        true,
    );
    lock.forEach((e) => (e.inert = true));
    Promise.race([
        Promise.all([loadFont("800 40px", "--display"), loadFont("600 13px", "--text")]),
        new Promise((r) => setTimeout(r, 1200)),
    ])
        .catch(() => {})
        .then(() => {
            last = performance.now();
            requestAnimationFrame(tick);
            setTimeout(() => {
                if (!over && !boo && k < 0) next();
            }, 1000);
        });
}
