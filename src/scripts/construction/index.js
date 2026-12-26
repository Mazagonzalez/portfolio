// The home page builds itself while you scroll: Figma-like cursors arrange
// every piece, the code panel "compiles" and things break on purpose.
// Everything is a function of the scroll position, so it also un-builds.
// Texts go through __() like the rest of the site (Spanish in src/i18n/es.json).
import { $, $$, __, BUILT, MET, REDUCED, clamp, io, loadFont, mix, remember, rnd } from "./utils.js";
import { ARROW, CAST } from "./cast.js";
import { playIntro } from "./intro.js";

/* Rendered by src/pages/index.astro from src/data and src/content */
const { projects: PROJECTS, jobs: JOBS, songs: SONGS } = JSON.parse($("#construction-data").textContent);
const SKILLS = $$(".words li").length;

let done = REDUCED || BUILT,
    now = 0;

/* ---------- the team ---------- */
const NAMES = Object.keys(CAST);
const TEAM = NAMES.filter(
    (n) => !["The client", "Internet Explorer", "Imperial soldier", "Old master"].includes(n),
); /* the rest are visitors */
function cursorEl(name, color = CAST[name]) {
    const el = document.createElement("div");
    el.className = "cur";
    el.style.setProperty("--c", color);
    el.innerHTML = ARROW + '<span class="tag"><span></span><i></i></span>';
    $(".tag span", el).textContent = __(name);
    return el;
}

/* ---------- engine: everything is a function of the scroll ---------- */
class Piece {
    constructor(sc, id, o) {
        this.sc = sc;
        this.f = o.el || $(`[data-f="${id}"]`, sc.fin);
        this.r = o.rawEl || $(`[data-r="${id}"]`, sc.raw);
        this.keys = o.keys;
        this.swap = o.swap ?? o.keys[0].t;
        this.ux = 0;
        this.uy = 0;
        this.f._p = this;
        this.handle = o.handle;
    }
    measure() {
        this.F = this.sc.box(this.f);
        this.R = this.r ? this.sc.box(this.r) : this.F;
        this.k = this.keys.map((k) => {
            let v = k.at;
            if (typeof v === "function") v = v(this, this.sc);
            if (v === "raw") v = { x: this.R.x - this.F.x, y: this.R.y - this.F.y, s: k.s };
            if (v === "fin" || !v) v = {};
            return { t: k.t, by: k.by, h: k.h, x: v.x || 0, y: v.y || 0, s: v.s ?? 1, r: v.r || 0 };
        });
    }
    pose(t) {
        const k = this.k;
        if (done || t >= k[k.length - 1].t) {
            const l = done ? { x: 0, y: 0, s: 1, r: 0 } : k[k.length - 1];
            return { x: l.x, y: l.y, s: l.s, r: l.r };
        }
        if (t <= k[0].t) return k[0];
        let i = 1;
        while (k[i].t < t) i++;
        const a = k[i - 1],
            b = k[i],
            u = io((t - a.t) / (b.t - a.t));
        return { x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), s: mix(a.s, b.s, u), r: mix(a.r, b.r, u) };
    }
    point(t, h) {
        const p = this.pose(t),
            F = this.F;
        let lx, ly;
        if (h === "br") {
            lx = F.w;
            ly = F.h;
        } else if (h === "r") {
            lx = F.w;
            ly = F.h / 2;
        } else {
            lx = Math.min(34, F.w * 0.4);
            ly = Math.min(22, F.h * 0.55);
        }
        const a = (p.r * Math.PI) / 180,
            c = Math.cos(a) * p.s,
            s = Math.sin(a) * p.s;
        return { x: F.x + p.x + lx * c - ly * s + this.ux, y: F.y + p.y + lx * s + ly * c + this.uy };
    }
    draw(t) {
        const p = this.pose(t),
            hid = !done && t < this.swap;
        if (hid !== this._h) {
            this._h = hid;
            this.f.classList.toggle("hid", hid);
            if (this.r) (this.r.closest("li") || this.r).classList.toggle("off", !hid);
        }
        const x = p.x + this.ux,
            y = p.y + this.uy;
        const tr =
            x || y || p.s !== 1 || p.r
                ? `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${p.r.toFixed(2)}deg) scale(${p.s.toFixed(4)})`
                : "";
        if (tr !== this._t) {
            this._t = tr;
            this.f.style.transform = tr;
        }
        let sel = "";
        if (!done && !hid)
            for (let i = 1; i < this.k.length; i++)
                if (this.k[i].by && t >= this.k[i - 1].t && t <= this.k[i].t) sel = CAST[this.k[i].by];
        if (sel !== this._s) {
            this._s = sel;
            this.f.classList.toggle("sel", !!sel);
            if (sel) this.f.style.setProperty("--sel", sel);
        }
    }
}
const readTime = (txt) => 0.7 + txt.length * 0.042; /* seconds */
class Scene {
    constructor(id, o) {
        this.id = id;
        this.el = $("#" + id);
        this.stage = $(".stage", this.el);
        this.fin = $(".fin", this.el);
        this.raw = $(".raw", this.el);
        this.layer = $(".cursors", this.el);
        this.pieces = [];
        this.moves = [];
        this.says = [];
        this.flags = [];
        this.props = [];
        this.cur = {};
        this.t = 0;
        Object.assign(this, o);
    }
    box(el) {
        let x = 0,
            y = 0,
            n = el;
        while (n && n !== this.stage) {
            x += n.offsetLeft;
            y += n.offsetTop;
            n = n.offsetParent;
        }
        return { x, y, w: el.offsetWidth, h: el.offsetHeight };
    }
    piece(id, o) {
        const p = new Piece(this, id, o);
        this.pieces.push(p);
        return p;
    }
    move(who, t0, t1, pos) {
        this.moves.push({ who, t0, t1, pos });
    }
    stand(who, t0, t1, fx, fy) {
        this.move(who, t0, t1, () => ({ x: this.W * fx, y: this.H * fy }));
    }
    say(who, t0, t1, text) {
        this.says.push({ who, t0, t1, text });
    }
    flag(el, cls, t0, t1 = 9) {
        this.flags.push({ el, cls, t0, t1 });
    }
    prop(t0, t1, fn) {
        this.props.push({ t0, t1, fn });
    }
    measure() {
        this.W = this.stage.clientWidth;
        this.H = this.stage.clientHeight;
        this.beforeMeasure && this.beforeMeasure();
        this.top = this.el.offsetTop;
        this.len = Math.max(1, this.el.offsetHeight - this.stage.offsetHeight);
        this.pieces.forEach((p) => p.measure());
        const gate = (t0, t1, txt) => ({ t0, t1, v: ((Math.min(t1, 1) - t0) * this.len) / readTime(txt) });
        this.gates = [
            ...this.says.map((s) => gate(s.t0, s.t1, s.text)),
            ...this.errors.map((e) => gate(e.t0, e.t1, e.msg)),
        ];
        const segs = {};
        this.pieces.forEach((p) =>
            p.k.forEach((k, i) => {
                if (k.by)
                    (segs[k.by] ??= []).push({
                        t0: p.k[i - 1].t,
                        t1: k.t,
                        pos: (t) => {
                            const q = p.point(t, k.h);
                            if (k.h === "br") {
                                q.x = Math.min(q.x, this.W - 22);
                                q.y = Math.min(q.y, this.H - 60);
                            }
                            return q;
                        },
                    });
            }),
        );
        this.moves.forEach((m) => (segs[m.who] ??= []).push(m));
        for (const w in segs) {
            segs[w].sort((a, b) => a.t0 - b.t0);
            const c = (this.cur[w] ??= { el: this.layer.appendChild(cursorEl(w)), i: Object.keys(this.cur).length });
            c.segs = segs[w];
        }
        this.afterMeasure && this.afterMeasure();
    }
    edge(i) {
        const a = rnd(i + this.id.length) * 4,
            f = rnd(i * 3 + 7);
        return a < 1
            ? { x: -60, y: this.H * f }
            : a < 2
              ? { x: this.W + 60, y: this.H * f }
              : a < 3
                ? { x: this.W * f, y: this.H + 60 }
                : { x: this.W * f, y: -60 };
    }
    where(c, t) {
        const S = c.segs,
            V = 0.055,
            L = 0.03;
        if (t < S[0].t0 - V) return null;
        const go = (a, b, u) => {
            u = io(clamp(u));
            const dx = b.x - a.x,
                dy = b.y - a.y,
                q = Math.sin(Math.PI * u) * 0.13;
            return { x: a.x + dx * u - dy * q, y: a.y + dy * u + dx * q, free: 1 };
        };
        if (t < S[0].t0) return go(this.edge(c.i), S[0].pos(S[0].t0), (t - S[0].t0 + V) / V);
        for (let i = 0; i < S.length; i++) {
            const s = S[i],
                n = S[i + 1];
            if (t <= s.t1) return { ...s.pos(t), free: 0 };
            if (n && t < n.t0) {
                const w = Math.min(n.t0 - s.t1, V);
                return go(s.pos(s.t1), n.pos(n.t0), (t - n.t0 + w) / w);
            }
            if (!n) {
                if (t < s.t1 + L) return { ...s.pos(s.t1), free: 1 };
                if (t > s.t1 + L + V) return null;
                return go(s.pos(s.t1), this.edge(c.i + 11), (t - s.t1 - L) / V);
            }
        }
    }
    pace() {
        let v = VH * 1.5;
        for (const g of this.gates) if (this.t >= g.t0 && this.t < g.t1) v = Math.min(v, g.v);
        return v;
    }
    place(y) {
        const e = this.top + this.len,
            o = y < this.top ? this.top - y : y > e ? e - y : 0;
        if (o !== this._o) {
            this._o = o;
            this.stage.style.transform = `translateY(${o.toFixed(1)}px)`;
        }
    }
    draw(t) {
        this.t = t;
        for (const p of this.props) p.fn(done ? 1 : clamp((t - p.t0) / (p.t1 - p.t0)), t);
        for (const f of this.flags) {
            const on = !done && t >= f.t0 && t < f.t1;
            if (on !== f.on) {
                f.on = on;
                f.el.classList.toggle(f.cls, on);
            }
        }
        for (const p of this.pieces) p.draw(t);
        if (done) return;
        for (const w in this.cur) {
            const c = this.cur[w],
                q = this.where(c, t);
            if (!q) {
                if (c.v !== 0) {
                    c.v = 0;
                    c.el.style.display = "none";
                }
                continue;
            }
            if (c.v !== 1) {
                c.v = 1;
                c.el.style.display = "block";
            }
            const a = q.free ? 5 : 1.2,
                x = q.x + Math.sin(now / 900 + c.i * 2) * a,
                y = q.y + Math.cos(now / 1100 + c.i * 3) * a;
            c.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
            const s = this.says.find((s) => s.who === w && t >= s.t0 && t < s.t1),
                txt = s ? s.text : now < c.until ? c.txt : "";
            if (txt !== c.txt) {
                c.txt = txt;
                c.until = txt ? now + readTime(txt) * 1000 : 0;
                $("i", c.el).textContent = txt;
            }
            const fl = x > this.W - (txt ? 235 : 120);
            if (fl !== c.fl) {
                c.fl = fl;
                c.el.classList.toggle("flip", fl);
            }
        }
    }
}
/* a cursor paints the section background by dragging a rectangle */
function paint(sc, who, t0, t1) {
    const p = $(".paint", sc.el),
        m = $(".marquee", sc.el);
    m.style.setProperty("--c", CAST[who]);
    sc.prop(t0, t1, (u) => {
        const e = io(u);
        p.style.clipPath = e >= 1 ? "none" : `inset(0 ${(100 - e * 100).toFixed(2)}% ${(100 - e * 100).toFixed(2)}% 0)`;
        m.style.display = e > 0 && e < 1 ? "block" : "none";
        m.style.width = e * sc.W + "px";
        m.style.height = e * sc.H + "px";
    });
    sc.move(who, t0, t1, (t) => {
        const e = io(clamp((t - t0) / (t1 - t0)));
        return { x: e * (sc.W - 6), y: e * (sc.H - 6) };
    });
}

/* ---------- 1. home ---------- */
const home = new Scene("home", {
    file: "hero.astro",
    ok: 0.9,
    errors: [
        {
            t0: 0.185,
            t1: 0.275,
            to: 0.31,
            title: __("ReferenceError: name is not defined"),
            msg: __("The title asks for a variable nobody created."),
        },
    ],
    code: [
        {
            v: [
                [0.2, ""],
                [0.25, __('const name = "Carlos Maza"')],
            ],
        },
        {
            v: [
                [0, "<h1>Carlos Maza</h1>"],
                [0.15, __("<h1>{name}</h1>")],
            ],
            err: [0.185, 0.275],
        },
        { v: [[0, __("<p>I build interfaces…</p>")]] },
        { v: [[0, __('<img src="me.webp" />')]] },
        { v: [[0.03, "<style>"]] },
        { v: [[0.05, "  body { background: mango; }"]] },
        { v: [[0.29, "  h1 { font-stretch: 150%; }"]] },
        {
            v: [
                [0.41, __("  .photo { rotate: -9deg; }")],
                [0.52, __("  .photo { scale: 2.6; }")],
                [0.61, __("  .photo { scale: 1; }")],
            ],
        },
        { v: [[0.33, __("  .buttons { display: flex; }")]] },
        { v: [[0.225, "  nav ul { gap: 32px; }"]] },
        { v: [[0.72, "  main { padding: 48px; }"]] },
        { v: [[0.8, "</style>"]] },
    ],
    log: [
        [0, "", __("astro dev, port 4321")],
        [0.04, "", __("hero.astro, reloading")],
        [0.185, "err", __("✗ hero.astro:2 name is not defined")],
        [0.275, "ok", __('✓ name = "Carlos Maza"')],
        [0.42, "ok", __("✓ font loaded: Anybody")],
        [0.53, "warn", __("! the photo is 2.6 times the design")],
        [0.63, "ok", __("✓ the photo is back to its size")],
        [0.9, "ok", __("✓ hero.astro compiled in 214 ms")],
    ],
});
{
    const s = home,
        h1 = $(".name"),
        l1 = $("#l1"),
        l2 = $("#l2"),
        ph = $(".photo");
    s.wide = [100, 100];
    s.beforeMeasure = () => {
        const m = parseFloat(getComputedStyle(s.fin).paddingLeft),
            av = s.W - m * 2,
            small = s.W < 700;
        const wAt = (el, w) => {
            el.style.transform = "";
            el.style.fontStretch = w + "%";
            return el.getBoundingClientRect().width / (s.pieces[0]._sc || 1);
        };
        h1.style.transform = "";
        let fs = s.H * (small ? 0.2 : 0.31);
        h1.style.fontSize = fs + "px";
        const need = small ? 92 : 72,
            w0 = wAt(l1, need);
        if (w0 > av) {
            fs *= av / w0;
            h1.style.fontSize = fs + "px";
        }
        const fit = (el, target) => {
            let a = 50,
                b = 150;
            for (let i = 0; i < 9; i++) {
                const c = (a + b) / 2;
                wAt(el, c) > target ? (b = c) : (a = c);
            }
            return a;
        };
        const side = fs * 0.74;
        ph.style.width = ph.style.height = side + "px";
        ph.style.borderRadius = fs * 0.08 + "px";
        s.wide = [fit(l1, av), fit(l2, av - side - fs * 0.12)];
        l1.style.fontStretch = s.wide[0] + "%";
        l2.style.fontStretch = s.wide[1] + "%";
        s.sx = [av / l1.getBoundingClientRect().width, 1];
        if (Math.abs(s.sx[0] - 1) < 0.02) s.sx[0] = 1;
        s.pieces.forEach((p) => (p._t = null));
    };
    const setW = (el, i, u) => {
        const v = (done ? s.wide[i] : mix(50, s.wide[i], io(u))).toFixed(1) + "%";
        if (el.style.fontStretch !== v) {
            el.style.fontStretch = v;
            const x = s.sx[i];
            el.style.transform = x !== 1 && u > 0 ? `scaleX(${mix(1, x, u)})` : "";
        }
    };
    s.prop(0.29, 0.4, (u) => setW(l1, 0, u));
    s.prop(0.305, 0.42, (u) => setW(l2, 1, u));
    s.stand("Design", -1, 0.035, 0.62, 0.36);
    s.move("Coffee", -1, 0.13, () => ({ x: s.W * 0.78, y: s.H * (s.W < 700 ? 0.8 : 0.62) }));
    s.say("Design", 0, 0.045, __("Shall we start?"));
    s.say("Coffee", 0.0, 0.1, __("One cup and I start"));
    paint(s, "Design", 0.05, 0.125);
    s.piece("name", {
        keys: [
            { t: 0.14, at: "raw", s: 0.32 },
            { t: 0.21, at: () => ({ x: 0, y: 0, s: 1 }), by: "Frontend" },
        ],
    });
    s.flag(h1, "bad", 0.175, 0.278);
    s.stand("QA", 0.215, 0.265, 0.52, 0.63);
    s.say("Frontend", 0.19, 0.235, __("Undefined?"));
    s.say("QA", 0.215, 0.275, __("Nobody declared the name"));
    const edge = (el) => {
        const b = s.box(el);
        return { x: b.x + el.getBoundingClientRect().width, y: b.y + b.h * 0.55 };
    };
    s.move("Design", 0.29, 0.4, () => edge(l1));
    s.move("Coffee", 0.305, 0.42, () => edge(l2));
    s.say("Design", 0.33, 0.44, __("Wider. Wider."));
    s.piece("photo", {
        keys: [
            { t: 0.41, at: "raw", s: 0.6 },
            { t: 0.47, at: (_, s) => ({ x: -s.W * 0.24, y: -s.H * 0.2, s: 1, r: -9 }), by: "Junior 2023" },
            { t: 0.53, at: (_, s) => ({ x: -s.W * 0.24, y: -s.H * 0.2, s: 1, r: -9 }) },
            { t: 0.58, at: (_, s) => ({ x: -s.W * 0.3, y: -s.H * 0.34, s: 2.6, r: -4 }), by: "The client", h: "br" },
            { t: 0.61, at: (_, s) => ({ x: -s.W * 0.3, y: -s.H * 0.34, s: 2.6, r: -4 }) },
            { t: 0.67, at: "fin", by: "Design" },
        ],
    });
    s.say("Junior 2023", 0.44, 0.5, __("I’ll put it here"));
    s.say("The client", 0.5, 0.61, __("Can we make it bigger?"));
    s.say("Design", 0.6, 0.7, __("We can. We shouldn’t."));
    s.piece("lead", {
        keys: [
            { t: 0.3, at: "raw" },
            { t: 0.37, at: "fin", by: "Backend" },
        ],
    });
    s.piece("c0", {
        keys: [
            { t: 0.32, at: "raw" },
            { t: 0.39, at: "fin", by: "QA" },
        ],
    });
    s.piece("c1", {
        keys: [
            { t: 0.335, at: "raw" },
            { t: 0.405, at: "fin", by: "Frontend" },
        ],
    });
    ["Backend", "Coffee", "3 a.m.", "Junior 2023", "Copy"].forEach((w, i) =>
        s.piece("n" + i, {
            keys: [
                { t: 0.195 + i * 0.011, at: "raw" },
                { t: 0.26 + i * 0.011, at: "fin", by: w },
            ],
        }),
    );
    s.piece("free", {
        keys: [
            { t: 0.235, at: "raw" },
            { t: 0.3, at: "fin", by: "SEO" },
        ],
    });
    $$(".hint", s.raw).forEach((e) => s.flag(e, "off", 0.1));
    const g = $(".guides", s.el);
    s.afterMeasure = () => {
        const m = s.box($(".titlebox")),
            n = s.box($(".top")),
            f = s.box($(".foot")),
            l = m.x;
        g.innerHTML = "";
        const v = (x, y, h) => {
            const b = document.createElement("b");
            b.style.cssText = `left:${x}px;top:${y}px;width:1.5px;height:${h}px`;
            b.dataset.n = Math.round(h);
            g.append(b);
        };
        v(l + s.W * 0.3, n.y + n.h, m.y - n.y - n.h);
        v(l + s.W * 0.3, m.y + m.h, f.y - m.y - m.h);
        const b = document.createElement("b");
        b.style.cssText = `left:0;top:${m.y + m.h * 0.5}px;height:1.5px;width:${l}px`;
        b.dataset.n = Math.round(l);
        g.append(b);
    };
    s.prop(0.74, 0.77, (u, t) => (g.style.opacity = done ? 0 : Math.min(u, clamp((0.87 - t) / 0.02))));
    s.stand("Design", 0.77, 0.84, 0.36, 0.68);
    s.say("Design", 0.76, 0.86, __("Breathe. That’s fine."));
}

/* ---------- 2. projects ---------- */
const grid = $("#grid"),
    lost = PROJECTS[1].page.split("/").pop();
const work = new Scene("projects", {
    file: __("projects.astro"),
    ok: 0.9,
    errors: [
        {
            t0: 0.485,
            t1: 0.575,
            to: 0.61,
            title: `404: ../asets/${lost}/1.webp`,
            msg: __("The folder is called assets, with a double s."),
        },
        {
            t0: 0.68,
            t1: 0.785,
            to: 0.87,
            title: __("position: absolute on .project"),
            msg: __("All seven cards went to the same corner."),
        },
    ],
    code: [
        { v: [[0, __("<h2>Projects</h2>")]] },
        { v: [[0.02, __('<div class="grid">')]] },
        { v: [[0.05, __("  {projects.map(p =>")]] },
        { v: [[0.09, __('    <article class="project">')]] },
        {
            v: [
                [0.45, '      <img src="../asets/…" />'],
                [0.55, '      <img src="../assets/…" />'],
            ],
            err: [0.485, 0.575],
        },
        { v: [[0.14, "    </article>)}"]] },
        { v: [[0.16, "</div>"]] },
        { v: [[0.18, "<style>"]] },
        { v: [[0.25, __("  .grid { display: grid; }")]] },
        { v: [[0.3, __("  .project:first-child {")]] },
        { v: [[0.32, "    grid-column: span 2; }"]] },
        {
            v: [
                [0.65, __("  .project { position: absolute; }")],
                [0.76, __("  .project { position: relative; }")],
            ],
            err: [0.68, 0.785],
        },
        { v: [[0.85, "</style>"]] },
    ],
    log: [
        [0, "", __("projects.astro, reloading")],
        [0.1, "", __(":count projects in src/content", { count: PROJECTS.length })],
        [0.46, "", __("optimizing images")],
        [0.485, "err", `✗ GET ../asets/${lost} 404`],
        [0.575, "ok", __("✓ :count images loaded", { count: PROJECTS.length })],
        [0.68, "err", __("✗ :count elements at position 0, 0", { count: PROJECTS.length })],
        [0.785, "ok", "✓ position: relative"],
        [0.9, "ok", __("✓ projects.astro compiled in 388 ms")],
    ],
});
{
    const s = work,
        W7 = ["Design", "Frontend", "Coffee", "Backend", "QA", "Junior 2023", "3 a.m."];
    s.prop(0, 0.01, () => {});
    $(".paint", s.el).style.clipPath = "none";
    s.piece("h", {
        keys: [
            { t: 0.02, at: "raw", s: 0.34 },
            { t: 0.08, at: "fin", by: "Design", h: "br" },
        ],
    });
    PROJECTS.forEach((_, i) => {
        const a = 0.05 + i * 0.02,
            b = 0.27 + i * 0.02,
            card = $(`[data-f="p${i}"]`);
        const mess = (q, s) => ({
            x: s.W * (0.04 + rnd(i + 2) * 0.62) - q.F.x,
            y: s.H * (i ? 0.16 + rnd(i * 5 + 1) * 0.46 : 0.34) - q.F.y,
            s: i ? 0.95 : 0.5,
            r: (rnd(i * 9 + 4) - 0.5) * 26,
        });
        const pile = (q) => ({ x: -q.F.x + 16 + i * 9, y: -q.F.y + 14 + i * 7, s: 1, r: (i - 3) * 1.1 });
        s.piece("p" + i, {
            keys: [
                { t: a, at: "raw", s: 0.22 },
                { t: a + 0.075, at: mess, by: W7[i % 7] },
                { t: b, at: mess },
                { t: b + 0.07, at: "fin", by: W7[(i + 3) % 7] },
                { t: 0.655 + i * 0.002, at: "fin" },
                { t: 0.685 + i * 0.003, at: pile },
                { t: 0.785 + i * 0.006, at: pile },
                { t: 0.835 + i * 0.006, at: "fin", by: W7[i % 7] },
            ],
        });
        s.flag(card, "wire", 0, 0.465 + i * 0.01);
    });
    s.piece("all", {
        keys: [
            { t: 0.36, at: "raw" },
            { t: 0.43, at: "fin", by: "Final commit" },
        ],
    });
    s.flag($('[data-f="p1"]'), "lost", 0.475, 0.575);
    s.piece("yours", {
        keys: [
            { t: 0.86, at: (_, s) => ({ x: 0, y: s.H * 0.4 }) },
            { t: 0.91, at: "fin", by: "Design" },
        ],
    });
    s.say("Design", 0.875, 0.95, __("We leave this one free"));
    s.say("Junior 2023", 0.14, 0.22, __("We’ll tidy it up later"));
    s.say("Design", 0.27, 0.36, __("Everything on the grid"));
    s.stand("Backend", 0.49, 0.56, 0.6, 0.34);
    s.say("Backend", 0.485, 0.58, __("Asets. With one s."));
    s.stand("QA", 0.69, 0.765, 0.62, 0.5);
    s.say("QA", 0.69, 0.775, __("Who wrote position: absolute?"));
    s.stand("3 a.m.", 0.705, 0.775, 0.44, 0.72);
    s.say("3 a.m.", 0.72, 0.8, __("It made sense at that hour"));
}

/* ---------- 3. skills ---------- */
const skills = new Scene("skills", {
    file: __("skills.astro"),
    ok: 0.9,
    errors: [
        {
            t0: 0.4,
            t1: 0.535,
            to: 0.76,
            title: __("overflow-x: the row doesn’t fit"),
            msg: __("There are :count skills on a single line.", { count: SKILLS }),
        },
    ],
    code: [
        { v: [[0, "<ul>"]] },
        { v: [[0.03, __("  {skills.map(s =>")]] },
        { v: [[0.06, __("    <li>{s.name}</li>)}")]] },
        { v: [[0.08, "</ul>"]] },
        { v: [[0.1, "<style>"]] },
        { v: [[0.03, __("  body { background: guava; }")]] },
        { v: [[0.14, "  ul { display: flex;"]] },
        {
            v: [
                [0.2, "    flex-wrap: nowrap; }"],
                [0.5, "    flex-wrap: wrap; }"],
            ],
            err: [0.4, 0.535],
        },
        { v: [[0.62, "  h3 { grid-column: 1; }"]] },
        { v: [[0.82, "</style>"]] },
    ],
    log: [
        [0, "", __("npm install skills")],
        [0.08, "", __("adding :count packages", { count: SKILLS })],
        [0.36, "ok", __("✓ :count packages, 0 vulnerabilities", { count: SKILLS })],
        [0.4, "err", __("✗ content overflows on the right")],
        [0.535, "ok", "✓ flex-wrap: wrap"],
        [0.9, "ok", __("✓ skills.astro compiled in 96 ms")],
    ],
});
{
    const s = skills,
        team = TEAM;
    paint(s, "Design", 0.01, 0.075);
    s.piece("h", {
        keys: [
            { t: 0.02, at: "raw", s: 0.34 },
            { t: 0.08, at: "fin", by: "Frontend", h: "br" },
        ],
    });
    const pc = [];
    s.lineX = [];
    s.beforeMeasure = () => {
        let x = parseFloat(getComputedStyle(s.fin).paddingLeft);
        pc.forEach((p, i) => {
            s.lineX[i] = x;
            x += p.f.offsetWidth + (s.W < 700 ? 14 : 26);
        });
        s.over = x - s.W;
    };
    for (let i = 0; i < SKILLS; i++) {
        const a = 0.07 + (i / SKILLS) * 0.216,
            b = 0.55 + (((i * 11) % SKILLS) / SKILLS) * 0.126,
            who = team[i % team.length];
        const line = (k) => (p, s) => ({
            x: s.lineX[i] - p.F.x - k * Math.min(s.over, s.W * 0.55),
            y: s.H * 0.47 - p.F.y,
        });
        pc.push(
            s.piece("w" + i, {
                keys: [
                    { t: a, at: "raw", s: 0.4 },
                    { t: a + 0.085, at: line(0), by: who },
                    { t: 0.4, at: line(0) },
                    { t: 0.47, at: line(1) },
                    { t: b, at: line(1) },
                    { t: b + 0.09, at: "fin", by: who },
                ],
            }),
        );
    }
    $$(".group", s.fin).forEach((_, i) =>
        s.piece("g" + i, {
            keys: [
                { t: 0.74 + i * 0.012, at: () => ({ x: 0, y: 14 }) },
                { t: 0.79 + i * 0.012, at: "fin", by: team[i + 1] },
            ],
        }),
    );
    s.stand("Responsive", 0.4, 0.525, 0.72, 0.3);
    s.say("Responsive", 0.41, 0.54, __("Where’s the rest of it?"));
    s.stand("Meetings", 0.43, 0.53, 0.2, 0.66);
    s.say("Meetings", 0.44, 0.54, __("I’ll book a call about it"));
    s.say("Friday deploy", 0.27, 0.36, __("Do I ship it like this?"));
    const server = pc.find((p) => p.f.textContent === __("Servers"));
    if (server) {
        s.move("Backend", 0.83, 0.95, () => ({ x: server.F.x + server.F.w * 0.5, y: server.F.y + server.F.h * 0.8 }));
        s.say("Backend", 0.83, 0.95, __("It turned on. I took a picture of it."));
    }
}

/* ---------- 4. experience ---------- */
const jobs = new Scene("experience", {
    file: __("experience.astro"),
    ok: 0.9,
    errors: [
        {
            t0: 0.56,
            t1: 0.675,
            to: 0.76,
            title: "RangeError: Invalid time value",
            msg: __('"Today" is not a date. OpenBox is heading to infinity.'),
        },
    ],
    code: [
        {
            v: [
                [0, '<table border="1">'],
                [0.08, __('<ol class="timeline">')],
            ],
        },
        { v: [[0.1, __("  {jobs.map(j => {")]] },
        {
            v: [
                [0.3, __("    const end = new Date(j.end)")],
                [0.63, __("    const end = j.end ?? new Date()")],
            ],
            err: [0.56, 0.675],
        },
        { v: [[0.36, __("    const width = end - j.start")]] },
        { v: [[0.4, __("    return <li style={{ width }} />")]] },
        { v: [[0.12, "  })}"]] },
        {
            v: [
                [0, "</table>"],
                [0.08, "</ol>"],
            ],
        },
    ],
    log: [
        [0, "", "git log --reverse"],
        [0.1, "", __("long ago, in a branch far, far away")],
        [0.2, "", __("2023: first commit at Core Soft")],
        [0.34, "", __("2024: no longer a junior")],
        [0.44, "", __("2025: three teams at once")],
        [0.56, "err", __("✗ OpenBox ends at Infinity")],
        [0.675, "ok", __("✓ end = today")],
        [0.9, "ok", __("✓ experience.astro compiled in 121 ms")],
    ],
});
{
    const s = jobs,
        w = ["Frontend", "Backend", "Coffee", "Design", "Junior 2023"];
    $(".paint", s.el).style.clipPath = "none";
    s.piece("h", {
        keys: [
            { t: 0.02, at: "raw", s: 0.34 },
            { t: 0.08, at: "fin", by: "Design", h: "br" },
        ],
    });
    s.flag($("#rawj"), "off", 0.17);
    s.piece("years", {
        keys: [
            { t: 0.12, at: (_, s) => ({ x: 0, y: s.H * 0.3 }) },
            { t: 0.2, at: "fin", by: "QA" },
        ],
    });
    JOBS.forEach((j, i) => {
        const n = 4 - i,
            a = 0.06 + n * 0.02,
            g = 0.24 + n * 0.055,
            g1 = g + 0.075,
            li = $(`[data-f="j${i}"]`),
            bar = $(".bar", li),
            em = $("em", li);
        const p = s.piece("j" + i, {
            keys: [
                { t: a, at: "raw" },
                { t: a + 0.08, at: "fin", by: w[i] },
            ],
        });
        const inf = i === 0,
            k = (t) => {
                let v = io(clamp((t - g) / (g1 - g))) * 0.94 + 0.06;
                if (inf) {
                    v *= 1 + 0.75 * io(clamp((t - 0.52) / 0.05));
                    if (t > 0.675) v = mix(1.75, 1, io(clamp((t - 0.675) / 0.05)));
                }
                return v;
            };
        s.prop(0, 1, (_, t) => {
            bar.style.transform = done ? "" : `scaleX(${k(t).toFixed(4)})`;
            const bad = !done && t >= g && t < 0.69 + n * 0.012,
                real = j.end ? `${j.start}–${j.end}` : __("since :year", { year: j.start }),
                tx = bad ? (inf && t > 0.54 ? "2025–Infinity" : "Invalid Date") : real;
            if (em.textContent !== tx) {
                em.textContent = tx;
                em.className = bad ? "bad" : "";
            }
        });
        const at = (t) => ({ x: p.F.x + p.F.w * k(t), y: p.F.y + p.F.h * 0.5 });
        s.move(w[i], g, inf ? 0.57 : g1, at);
        if (inf) s.move(w[i], 0.675, 0.725, at);
    });
    s.say("Junior 2023", 0.2, 0.33, __("My first job"));
    s.move("Old master", 0.265, 0.35, () =>
        s.W < 700 ? { x: s.W * 0.97, y: s.H * 0.73 } : { x: s.W * 0.6, y: s.H * 0.78 },
    );
    s.say("Old master", 0.26, 0.365, __("Much to learn you still have"));
    s.say("Frontend", 0.525, 0.6, __("How far do I stretch it?"));
    s.stand("QA", 0.58, 0.67, 0.42, 0.52);
    s.say("QA", 0.59, 0.69, __("Until today. Still there."));
}

/* ---------- 5. contact ---------- */
const contact = new Scene("contact", {
    file: __("contact.astro"),
    ok: 0.9,
    errors: [
        {
            t0: 0.17,
            t1: 0.27,
            to: 0.64,
            title: __("margin-left: 340px is not centering"),
            msg: __("It only looks right on Junior 2023’s screen."),
        },
        {
            t0: 0.27,
            t1: 0.4,
            to: 0.64,
            title: __("float: center doesn’t exist"),
            msg: __("The browser ignores it. Back to the corner."),
        },
        {
            t0: 0.4,
            t1: 0.545,
            to: 0.64,
            title: __("left: 50% centers the corner"),
            msg: __("The button is off by half its own width."),
        },
    ],
    code: [
        { v: [[0, __("<h2>Shall we build yours?</h2>")]] },
        {
            v: [
                [0, __("<button>Email</button>")],
                [0.1, __('<a class="email" href="mailto:…">')],
            ],
        },
        { v: [[0.03, "<style>"]] },
        { v: [[0.03, "  body { background: mango; }"]] },
        { v: [[0.12, __("  .email {")]] },
        {
            v: [
                [0.15, "    margin-left: 340px;"],
                [0.25, "    float: center;"],
                [0.36, "    position: absolute; left: 50%;"],
                [0.49, "    place-self: center;"],
            ],
            err: [0.17, 0.545],
        },
        { v: [[0.13, "  }"]] },
        { v: [[0.7, __("  .links { gap: 26px; }")]] },
        { v: [[0.82, "</style>"]] },
    ],
    log: [
        [0, "", __("contact.astro, reloading")],
        [0.17, "err", __("✗ 340 px too many on the left")],
        [0.28, "err", __("✗ float: center doesn’t exist")],
        [0.4, "err", __("✗ centered, but from the corner")],
        [0.545, "ok", __("✓ it’s centered")],
        [0.56, "ok", __("✓ it’s actually centered")],
        [0.9, "ok", __("✓ 5 sections ready to publish")],
    ],
});
{
    const s = contact;
    paint(s, "Design", 0.01, 0.075);
    s.piece("mail", {
        keys: [
            { t: 0.09, at: "raw" },
            { t: 0.16, at: (p, s) => ({ x: s.W * 0.62 - p.F.x, y: s.H * 0.2 }), by: "Junior 2023" },
            { t: 0.255, at: (p, s) => ({ x: s.W * 0.62 - p.F.x, y: s.H * 0.2 }) },
            { t: 0.29, at: (p) => ({ x: -p.F.x + 12, y: -p.F.y + 12 }), by: "Coffee" },
            { t: 0.37, at: (p) => ({ x: -p.F.x + 12, y: -p.F.y + 12 }) },
            { t: 0.42, at: (p) => ({ x: p.F.w / 2, y: p.F.h / 2 }), by: "Backend" },
            { t: 0.505, at: (p) => ({ x: p.F.w / 2, y: p.F.h / 2 }) },
            { t: 0.56, at: "fin", by: "Design" },
        ],
    });
    s.stand("Backend", 0.42, 0.52, 0.62, 0.66);
    s.say("Junior 2023", 0.15, 0.24, __("Looks fine to me"));
    s.say("Coffee", 0.29, 0.36, __("float: center?"));
    s.say("Backend", 0.42, 0.5, __("Technically it’s at 50%"));
    s.stand("Imperial soldier", 0.49, 0.555, 0.82, 0.2);
    s.say("Imperial soldier", 0.485, 0.57, __("I aimed for the center"));
    $$(".cross i", s.el).forEach((e, i) =>
        s.prop(0.497 + i * 0.009, 0.5 + i * 0.009, (u) => (e.style.opacity = done ? 0 : u)),
    );
    const x = $(".cross", s.el);
    s.flag(x, "sabers", 0.562, 0.67);
    s.prop(0.17, 0.2, (u, t) => (x.style.opacity = done ? 0 : Math.min(u, clamp((0.67 - t) / 0.03))));
    const party = [
        ["Junior 2023", 0.2, 0.3, __("It’s centered!")],
        ["Coffee", 0.76, 0.27, __("Take a screenshot")],
        ["QA", 0.16, 0.68, __("Nobody touch it")],
        ["Backend", 0.72, 0.7, __("Finally!")],
        ["3 a.m.", 0.42, 0.8, __("Now I can sleep")],
    ];
    party.forEach(([n, a, b, t], i) => {
        s.stand(n, 0.585 + i * 0.006, 0.655, a, b);
        s.say(n, 0.585 + i * 0.006, 0.67, t);
    });
    s.piece("h", {
        keys: [
            { t: 0.67, at: "raw", s: 0.32 },
            { t: 0.74, at: "fin", by: "Design" },
        ],
    });
    s.piece("p", {
        keys: [
            { t: 0.69, at: "raw" },
            { t: 0.755, at: "fin", by: "Copy" },
        ],
    });
    $$(".links a", s.el).forEach((_, i) =>
        s.piece("k" + i, {
            keys: [
                { t: 0.69 + i * 0.009, at: "raw" },
                { t: 0.76 + i * 0.009, at: "fin", by: ["Frontend", "QA", "Coffee"][i % 3] },
            ],
        }),
    );
    s.stand("Internet Explorer", 0.86, 2, 0.8, 0.8);
    s.say("Internet Explorer", 0.86, 2, __("Hi. Did you start already?"));
    const b = $(".publish");
    s.prop(0.83, 0.85, (u) => {
        const off = u < 1 || done;
        if (b.disabled !== off) b.disabled = off;
    });
}
const SCENES = [home, work, skills, jobs, contact];

/* ---------- code panel ---------- */
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const paintCode = (s) =>
    esc(s)
        .replace(/("[^"]*"?)/g, '<span class="s">$1</span>')
        .replace(/(&lt;\/?[a-z0-9]*|\/?&gt;)/g, '<span class="t">$1</span>')
        .replace(/(\b(?:const|return|new)\b)/g, '<span class="k">$1</span>')
        .replace(/(:\s)([^;<{]+)(;)/g, '$1<span class="n">$2</span>$3');
const dev = { code: $("#code"), log: $("#log"), err: $("#err"), file: $("#file"), pct: $("#pct"), bar: $("#prog i") };
let shown = null,
    lineEls = [],
    errOn = null,
    logN = -1;
function drawDev(s, pct) {
    if (shown !== s) {
        shown = s;
        dev.file.textContent = s.file;
        dev.code.innerHTML = "";
        lineEls = s.code.map(() => dev.code.appendChild(document.createElement("div")));
        lineEls.forEach((e) => (e._k = ""));
        logN = -1;
    }
    const t = s.t;
    let act = 0,
        best = -1;
    s.code.forEach((l, i) => {
        let v = null;
        for (const q of l.v) if (t >= q[0]) v = q;
        const e = lineEls[i];
        const n = v ? Math.round(clamp((t - v[0] + 0.002) / 0.03) * v[1].length) : 0,
            txt = v ? v[1].slice(0, v[0] === 0 ? 999 : n) : "";
        if (v && v[0] > best && v[1]) {
            best = v[0];
            act = i;
        }
        const bad = l.err && t >= l.err[0] && t < l.err[1],
            k = (v ? 1 : 0) + txt + (bad ? "!" : "");
        if (e._k !== k) {
            e._k = k;
            e.style.display = v && (v[1] || l.v.length < 2) ? "" : "none";
            e.innerHTML = paintCode(txt) || " ";
            e.classList.toggle("e", !!bad);
        }
    });
    lineEls.forEach((e, i) => e.classList.toggle("now", i === act));
    const a = lineEls[act],
        top = a.offsetTop - dev.code.offsetTop;
    dev.code.scrollTop = Math.max(0, top - dev.code.clientHeight + a.offsetHeight * 2);
    let n = 0;
    while (n < s.log.length && t >= s.log[n][0]) n++;
    if (n !== logN) {
        logN = n;
        dev.log.innerHTML = s.log
            .slice(Math.max(0, n - 6), n)
            .map((l) => `<li class="${l[1]}">${esc(l[2])}</li>`)
            .join("");
    }
    const er = s.errors.find((e) => t >= e.t0 && t < e.t1) || null;
    if (er !== errOn) {
        errOn = er;
        dev.err.classList.toggle("on", !!er);
        if (er) {
            $("b", dev.err).textContent = er.title;
            $("p", dev.err).textContent = er.msg;
        }
        document.title = er ? "Error: " + er.title : __("Carlos Maza, frontend developer");
    }
    const pc = Math.round(pct * 100) + " %";
    if (dev.pct.textContent !== pc) dev.pct.textContent = pc;
    dev.bar.style.transform = `scaleX(${pct.toFixed(4)})`;
}

/* ---------- loop ---------- */
let speed = 0,
    direct = false; /* direct: jumps asked for on purpose (menu, "Fix it", End key) have no speed limit */
let sy = scrollY,
    last = performance.now(),
    VH = innerHeight;
function measure() {
    VH = innerHeight;
    SCENES.forEach((s) => {
        s.pieces.forEach((p) => {
            p.f.style.transform = "";
            p._t = null;
        });
        s.measure();
        s.draw(s.t);
    });
}
function frame(ts) {
    now = ts;
    const dt = Math.min(0.05, (ts - last) / 1000);
    last = ts;
    const y = scrollY,
        gap = y - sy;
    let step = gap * (1 - Math.exp(-dt * 11));
    if (Math.abs(gap) < 0.3) {
        sy = y;
        speed = 0;
        if (!gliding) direct = false;
    } else {
        if (!done && !direct && gap > 0) {
            const far = Math.max(0, gap / VH - 1);
            speed += ((shown || home).pace() * (1 + far * far * 1.5) - speed) * (1 - Math.exp(-dt * 8));
            step = Math.min(step, speed * dt);
        }
        sy += step;
    }
    let act = SCENES[0];
    for (const s of SCENES) {
        const h = s.el.offsetHeight;
        if (s.top <= sy + VH * 0.5) act = s;
        if (!done) s.place(sy);
        const near = s.top < sy + VH * 1.1 && s.top + h > sy - VH * 0.1;
        if (near || s._near) {
            s._near = near;
            s.draw(done ? 1 : clamp((sy - s.top + VH * 0.12) / (s.len + VH * 0.12)));
        }
    }
    if (!done) drawDev(act, clamp(sy / Math.max(1, document.documentElement.scrollHeight - VH)));
    guests.forEach((g) => g.step(ts));
    extras(ts, dt);
    requestAnimationFrame(frame);
}
let glide = 0,
    gliding = false;
/* with the wheel, the page never gets more than a screen and a half ahead of the construction */
addEventListener(
    "wheel",
    (e) => {
        if (!done && !direct && !e.ctrlKey && e.deltaY > 0 && scrollY - sy > VH * 1.5 && !$("dialog[open]"))
            e.preventDefault();
    },
    { passive: false },
);
addEventListener("keydown", (e) => {
    if ((e.key === "End" || e.key === "Home") && e.target === document.body) direct = true;
});
function scrollToY(y, ms) {
    const a = scrollY,
        d = y - a,
        id = ++glide,
        t0 = performance.now();
    ms ??= clamp((Math.abs(d) / VH) * 330, 350, 2600);
    direct = true;
    if (REDUCED) {
        scrollTo(0, y);
        return;
    }
    gliding = true;
    const f = (t) => {
        if (id !== glide) return;
        const u = clamp((t - t0) / ms);
        scrollTo(0, a + d * io(u));
        if (u < 1) requestAnimationFrame(f);
        else gliding = false;
    };
    requestAnimationFrame(f);
}
["wheel", "touchstart", "keydown"].forEach((e) =>
    addEventListener(
        e,
        () => {
            glide++;
            if (gliding) gliding = direct = false;
        },
        { passive: true },
    ),
);
const yAt = (s, t) => (done ? s.top : s.top - VH * 0.12 + (s.len + VH * 0.12) * t);
const goTo = (id) => {
    const s = SCENES.find((s) => s.id === id);
    scrollToY(yAt(s, 0.92));
};
$$('a[href^="#"]').forEach((a) =>
    a.addEventListener("click", (e) => {
        e.preventDefault();
        if (!a._moved) goTo(a.getAttribute("href").slice(1));
    }),
);
$("#err button").onclick = () => {
    if (errOn) scrollToY(yAt(shown, errOn.to), 1300);
};
SCENES.forEach((s) =>
    s.fin.addEventListener("focusin", (e) => {
        if (!done && s.t < 0.88 && e.target.matches(":focus-visible")) scrollToY(yAt(s, 0.92), 500);
    }),
);

function setDone(v, y) {
    done = v;
    remember("built", v);
    errOn = null;
    document.title = __("Carlos Maza, frontend developer");
    document.body.classList.toggle("done", v);
    shown = null;
    dev.err.classList.remove("on");
    SCENES.forEach((s) => (s.t = v ? 1 : s.t));
    measure();
    const top = typeof y === "function" ? y() : y;
    scrollTo(0, top);
    sy = top;
    SCENES.forEach((s) => (s._near = true));
}
$("#skip").onclick = () => {
    const i = SCENES.indexOf(shown || home);
    setDone(true, () => SCENES[i].top);
    $(".top-again").focus({ preventScroll: true });
};
$$(".again").forEach(
    (b) =>
        (b.onclick = () => {
            setDone(false, 0);
            $("#skip").focus({ preventScroll: true });
        }),
);

/* ---------- visitors: cursors that react to you ---------- */
const guests = new Set(),
    live = $("#live");
let gi = 0;
function guest(who, text, path, after) {
    // path: [{ms, to():{x,y}, on(u)}]
    const el = cursorEl(who);
    live.append(el);
    $("i", el).textContent = text;
    const side = gi++ % 2 ? -70 : innerWidth + 70;
    const g = {
        i: 0,
        t0: performance.now(),
        from: { x: side, y: innerHeight * (0.2 + 0.6 * rnd(gi)) },
        el,
        step(ts) {
            const p = path[g.i];
            if (!p) {
                el.remove();
                guests.delete(g);
                after && after();
                return;
            }
            const raw = clamp((ts - g.t0) / p.ms),
                u = io(raw),
                b = p.to(u);
            const pos = p.on ? b : { x: mix(g.from.x, b.x, u), y: mix(g.from.y, b.y, u) };
            p.on && p.on(u);
            const q = p.on ? p.to(u) : pos;
            el.style.transform = `translate(${q.x}px,${q.y}px)`;
            el.classList.toggle("flip", q.x > innerWidth - 240);
            if (raw >= 1) {
                g.i++;
                g.from = q;
                g.t0 = ts;
            }
        },
    };
    guests.add(g);
    return g;
}
const out = () => ({ x: gi % 2 ? -90 : innerWidth + 90, y: innerHeight * 0.4 });

let fingerDrag = false;
/* moving pieces: someone comes and puts them back */
const SCOLD = [
    __("That goes here"),
    __("That was aligned"),
    __("I saw that"),
    __("Not again"),
    __("Exactly eight pixels, please"),
    __("It took me an afternoon to put it there"),
];
let sn = 0;
addEventListener("pointerdown", (e) => {
    if (e.button) return;
    const touch = e.pointerType !== "mouse",
        el = e.target.closest(".drag");
    if (!el || !el._p) return;
    const p = el._p,
        s = p.sc;
    if (!done && p.k.some((k, i) => i && s.t < k.t)) return;
    if (!touch) e.preventDefault();
    const x0 = e.clientX,
        y0 = e.clientY,
        ux = p.ux,
        uy = p.uy;
    let mv = false,
        ready = !touch,
        off = false;
    p.back && (p.back = false);
    floats.delete(p);
    loose.delete(p);
    p.f.style.rotate = "";
    const hold = touch
        ? setTimeout(() => {
              ready = true;
              fingerDrag = true;
              el.classList.add("held");
              navigator.vibrate?.(12);
          }, 300)
        : 0;
    const move = (m) => {
        const dx = m.clientX - x0,
            dy = m.clientY - y0;
        if (off || (!mv && Math.hypot(dx, dy) < 6)) return;
        if (!ready) {
            clearTimeout(hold);
            off = true;
            return;
        }
        mv = true;
        el.classList.add("held");
        p.ux = ux + dx;
        p.uy = uy + dy;
    };
    const up = () => {
        removeEventListener("pointermove", move);
        removeEventListener("pointerup", up);
        removeEventListener("pointercancel", up);
        clearTimeout(hold);
        fingerDrag = false;
        el.classList.remove("held");
        el._moved = mv;
        setTimeout(() => (el._moved = false), touch ? 80 : 0);
        if (mv || p.ux || p.uy) putBack(p);
        if (mv) mission("move");
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
});
addEventListener(
    "click",
    (e) => {
        const el = e.target.closest(".drag");
        if (el && el._moved) {
            e.preventDefault();
            e.stopPropagation();
        }
    },
    true,
);
addEventListener("dragstart", (e) => e.preventDefault());
addEventListener("contextmenu", (e) => {
    if (fingerDrag) e.preventDefault();
});
$$(".drag").forEach((el) =>
    el.addEventListener(
        "touchmove",
        (e) => {
            if (fingerDrag) e.preventDefault();
        },
        { passive: false },
    ),
);
function putBack(p) {
    const token = (p.back = {}),
        who = NAMES[(sn * 5) % 7],
        at = () => {
            const r = p.f.getBoundingClientRect();
            return { x: r.left + Math.min(34, r.width * 0.4), y: r.top + Math.min(22, r.height * 0.55) };
        };
    let sx, sy0;
    p.f.style.zIndex = 20;
    guest(
        who,
        SCOLD[sn++ % SCOLD.length],
        [
            { ms: 750, to: at },
            { ms: 350, to: at },
            {
                ms: 750,
                to: at,
                on: (u) => {
                    if (p.back !== token) return;
                    if (sx === undefined) {
                        sx = p.ux;
                        sy0 = p.uy;
                    }
                    p.ux = sx * (1 - u);
                    p.uy = sy0 * (1 - u);
                },
            },
            { ms: 500, to: at },
            { ms: 600, to: out },
        ],
        () => {
            if (p.back === token) {
                p.ux = p.uy = 0;
                p.f.style.zIndex = "";
            }
        },
    );
}

/* your cursor and the chat */
const me = $("#me"),
    label = $("#me .tag span"),
    inp = $("#me input");
let mx = innerWidth / 2,
    my = innerHeight / 2;
if (matchMedia("(hover:hover) and (pointer:fine)").matches) {
    addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse") return;
        mx = e.clientX;
        my = e.clientY;
        /* the photo is a link, and nothing else says so */
        label.textContent = e.target.closest?.(".photo") ? __("About") : __("You");
        me.style.display = "block";
        me.style.transform = `translate(${Math.min(mx, innerWidth - (me.classList.contains("talk") ? 250 : 60))}px,${Math.min(my, innerHeight - 70)}px)`;
    });
    document.addEventListener("pointerleave", () => {
        if (!me.classList.contains("talk")) me.style.display = "none";
    });
}
const HOVER = matchMedia("(hover:hover) and (pointer:fine)").matches;
function openChat(x, y) {
    mx = x;
    my = y;
    me.style.display = "block";
    me.style.transform = `translate(${x}px,${y}px)`;
    me.classList.add("talk");
    inp.focus({ preventScroll: true });
}
const hush = () => {
    if (!HOVER) me.style.display = "none";
    me.classList.remove("talk");
    inp.value = "";
    inp.blur();
};
addEventListener("keydown", (e) => {
    if (e.target === inp) {
        if (e.key === "Escape") hush();
        if (e.key === "Enter" && inp.value.trim()) {
            answer(inp.value.trim());
            hush();
        }
        return;
    }
    if (e.key === "/" && !$("dialog[open]") && !shipEl.classList.contains("on")) {
        e.preventDefault();
        openChat(clamp(mx, 10, innerWidth - 250), clamp(my, 10, innerHeight - 90));
    }
});
inp.addEventListener("blur", hush);
const ANSWERS = [
    [/hola|buenas|hey|hello|\bhi\b/i, "Design", __("Hi. Careful, the floor is still wet")],
    [
        /contrat|trabaj|proyecto|cotiz|precio|cuest|presupuesto|vacante|hire|hiring|\bjob|work with|project|quote|price|budget/i,
        "Backend",
        __("Let’s talk about that by email. I’ll take you there"),
        "contact",
    ],
    [/caf[eé]|tinto|coffee/i, "Coffee", __("Black, no sugar")],
    [/logo|grande|bigger/i, "The client", __("That’s what I said!")],
    [/bug|error|falla|roto|broken/i, "QA", __("It’s not a bug. It’s in the script")],
    [
        /star wars|jedi|galax/i,
        "Old master",
        __('Type ":word". Trust me', { word: HOVER ? __("lightsaber") : __("hyperspace") }),
    ],
    [/figma/i, "Design", __("I already shared the file. I think")],
    [/cent(r|er)/i, "Frontend", __("We don’t talk about that")],
    [/carlos/i, "Junior 2023", __("I’m closer than you think")],
    [/dorm|noche|hora|sleep|night|\btime\b/i, "3 a.m.", __("Sleep? One more commit")],
];
const ELSE = [
    ["Meetings", __("I’ll add it to Tuesday’s agenda")],
    ["Frontend", __("Works on my machine")],
    ["Copy", __("Nice line. Can I use it?")],
    ["QA", __("Got a screenshot of that?")],
];
let en = 0;
function answer(q) {
    mission("talk");
    const sec = SECRET.find((s) => s[0].test(q));
    if (sec) {
        sec[1](q);
        return;
    }
    const r = ANSWERS.find((a) => a[0].test(q)) || [0, ...ELSE[en++ % ELSE.length]],
        x = mx,
        y = my,
        to = () => ({
            x: clamp(x + (x > innerWidth * 0.6 ? -150 : 130), 20, innerWidth - 60),
            y: clamp(y + 46, 20, innerHeight - 110),
        });
    guest(
        r[1],
        r[2],
        [
            { ms: 800, to },
            { ms: 2600, to },
            { ms: 600, to: out },
        ],
        r[3] ? () => goTo(r[3]) : null,
    );
}

/* project dialog */
const dlg = $("#dlg");
grid.addEventListener("click", (e) => {
    const c = e.target.closest(".card");
    if (!c) return;
    const p = PROJECTS[+c.dataset.f.slice(1)],
        im = $$("img", dlg);
    im[0].src = p.cover;
    im[0].alt = __("Home page of :name", { name: p.name });
    im[1].style.display = p.phone ? "" : "none";
    if (p.phone) im[1].src = p.phone;
    im[1].alt = __(":name on a phone", { name: p.name });
    $(".pics", dlg).style.setProperty("--a", p.accent);
    $("#dt").textContent = p.name;
    $("#dd").textContent = p.description;
    $("#ds").textContent = __("Built with :list and :last.", {
        list: p.stack.slice(0, -1).join(", "),
        last: p.stack.at(-1),
    });
    const a = $(".btn", dlg);
    a.style.display = p.url ? "" : "none";
    if (p.url) {
        a.href = p.url;
        a.textContent = __("Visit :site", { site: new URL(p.url).host.replace(/^www\./, "") });
    }
    $(".case", dlg).href = p.page;
    dlg.showModal();
});
dlg.addEventListener("click", (e) => {
    if (e.target === dlg || e.target.closest(".close")) dlg.close();
});

/* ---------- missions ---------- */
const won = new Set();
let prized = false;
function mission(m) {
    if (won.has(m)) return;
    won.add(m);
    const b = $(`#play [data-m=${m}]`);
    b.classList.add("ok");
    b.insertAdjacentHTML("beforeend", `<span class="sr">${__(", done")}</span>`);
    prize();
}
function prize() {
    if (prized || won.size < 4 || shipEl.classList.contains("on")) return;
    prized = true;
    const to = () => ({ x: innerWidth * 0.5 - 20, y: innerHeight * 0.42 });
    setTimeout(
        () =>
            guest("The client", __("Approved. No changes."), [
                { ms: 1100, to },
                { ms: 3400, to },
                { ms: 900, to: out },
            ]),
        2600,
    );
    setTimeout(
        () =>
            guest("Design", __("Did they say no changes?"), [
                { ms: 900, to: () => ({ x: innerWidth * 0.22, y: innerHeight * 0.62 }) },
                { ms: 2300, to: () => ({ x: innerWidth * 0.22, y: innerHeight * 0.62 }) },
                { ms: 700, to: out },
            ]),
        4300,
    );
}
const settled = (p) => !p.f.classList.contains("hid") && (done || p.k.every((k, i) => !i || p.sc.t >= k.t));
const inView = (el) => {
    const r = el.getBoundingClientRect();
    return r.width && r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth;
};
const pointAt = (el, who, text) => {
    const to = () => {
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 };
    };
    guest(who, text, [
        { ms: 800, to },
        { ms: 2600, to },
        { ms: 600, to: out },
    ]);
};
const PLAY = {
    move() {
        const s = shown || home,
            go = () => {
                const p = s.pieces.find((p) => p.f.classList.contains("drag") && settled(p) && inView(p.f));
                if (p)
                    pointAt(
                        p.f,
                        "Junior 2023",
                        HOVER ? __("Drag this one. I saw nothing") : __("Press and hold this one, then move it"),
                    );
            };
        if (s.pieces.every(settled)) go();
        else {
            scrollToY(yAt(s, 0.96));
            setTimeout(go, 2700);
        }
    },
    talk() {
        openChat(HOVER ? innerWidth * 0.35 : 16, innerHeight * 0.3);
    },
    force: () => useForce(),
    publish() {
        const b = $(".publish"),
            go = () => {
                if (!b.disabled && inView(b)) pointAt(b, "Friday deploy", __("Go on. What could go wrong?"));
            };
        if (!b.disabled && inView(b)) go();
        else {
            scrollToY(yAt(contact, 0.96));
            setTimeout(go, 2700);
        }
    },
};
$$("#play button").forEach((b) => (b.onclick = () => PLAY[b.dataset.m]()));

/* ---------- publish ---------- */
const shipEl = $("#ship");
$(".publish").onclick = () => {
    shipEl.classList.add("on");
    // From here on it is published, even if they reload before closing this screen
    remember("built", true);
    mission("publish");
    const team = TEAM,
        W = innerWidth,
        H = innerHeight,
        end = $(".end", shipEl);
    $$(".cur", shipEl).forEach((e) => e.remove());
    shipEl.animate([{ clipPath: "circle(0% at 50% 75%)" }, { clipPath: "circle(140% at 50% 75%)" }], {
        duration: REDUCED ? 1 : 600,
        easing: "ease-in-out",
    });
    const N = team.length,
        R = Math.min(W * 0.36, H * 0.36, 330),
        all = team.map((n, i) => {
            const el = cursorEl(n);
            shipEl.append(el);
            const a = (i / N) * Math.PI * 2,
                p = (k, q = 1) => `translate(${Math.cos(a + k) * R * q * 1.25}px,${Math.sin(a + k) * R * q}px)`;
            const an = el.animate(
                [
                    { transform: p(-1.2, 3.2), offset: 0, easing: "cubic-bezier(.2,.8,.2,1)" },
                    { transform: p(0), offset: 0.3, easing: "linear" },
                    { transform: p(0.5), offset: 0.74, easing: "cubic-bezier(.7,0,.8,.3)" },
                    { transform: "translate(0,-6vh)", offset: 1 },
                ],
                { duration: 4600, delay: i * 25, fill: "both" },
            );
            setTimeout(
                () => {
                    $(".tag span", el).textContent = "Carlos";
                    el.animate([{ scale: 1 }, { scale: 1.25 }, { scale: 1 }], 260);
                },
                1700 + i * 85,
            );
            an.onfinish = () => {
                if (i) el.remove();
            };
            return el;
        });
    setTimeout(
        () => {
            all[0].animate(
                [
                    { scale: 1, opacity: 1 },
                    { scale: 2.4, opacity: 1, offset: 0.5 },
                    { scale: 3, opacity: 0 },
                ],
                { duration: 620, fill: "forwards" },
            );
            end.animate(
                [
                    { opacity: 0, transform: "translateY(5vh)" },
                    { opacity: 1, transform: "none" },
                ],
                { duration: 700, delay: 260, fill: "forwards", easing: "cubic-bezier(.2,.8,.2,1)" },
            );
            $("a", end).focus({ preventScroll: true });
        },
        REDUCED ? 50 : 5080,
    );
};
$("#see").onclick = () => {
    setDone(true, 0);
    shipEl.animate([{ clipPath: "inset(0)" }, { clipPath: "inset(0 0 100% 0)" }], {
        duration: REDUCED ? 1 : 650,
        easing: "cubic-bezier(.7,0,.2,1)",
    }).onfinish = () => {
        shipEl.classList.remove("on");
        prize();
        $(".end", shipEl)
            .getAnimations()
            .forEach((a) => a.cancel());
        $$(".cur", shipEl).forEach((e) => e.remove());
    };
};
addEventListener("keydown", (e) => {
    if (e.key === "Escape" && shipEl.classList.contains("on")) $("#see").click();
    if (e.key === "Tab" && shipEl.classList.contains("on")) {
        const f = [$(".end a"), $("#see")];
        e.preventDefault();
        f[(f.indexOf(document.activeElement) + 1) % 2].focus();
    }
});

/* ---------- the Force, the lightsaber and other things from a galaxy far away ---------- */
const floats = new Map(),
    loose = new Set();
const curScene = () => SCENES.findLast((s) => s.top <= sy + VH * 0.5) || home;
const grab = () =>
    curScene().pieces.filter(
        (p) =>
            p.f.classList.contains("drag") &&
            settled(p) &&
            !p.f.classList.contains("held") &&
            ((r) => r.width && r.bottom > 0 && r.top < innerHeight)(p.f.getBoundingClientRect()),
    );
const bounce = (u) => {
    const n = 7.5625,
        d = 2.75;
    return u < 1 / d
        ? n * u * u
        : u < 2 / d
          ? n * (u -= 1.5 / d) * u + 0.75
          : u < 2.5 / d
            ? n * (u -= 2.25 / d) * u + 0.9375
            : n * (u -= 2.625 / d) * u + 0.984375;
};
function rest(p) {
    p.ux = p.uy = 0;
    p.f.style.rotate = "";
    p.f.style.zIndex = "";
}
function force() {
    const l = grab();
    if (!l.length) return false;
    const t = performance.now();
    l.forEach((p, i) => {
        p.back = false;
        loose.delete(p);
        floats.set(p, { t0: t + i * 45, i, x: p.ux, y: p.uy });
    });
    mission("force");
    return true;
}
const useForce = () => {
    const go = () => {
        if (force())
            setTimeout(
                () =>
                    say3(
                        "Old master",
                        __('Good. Now type ":word" in the chat', { word: HOVER ? __("lightsaber") : __("hyperspace") }),
                    ),
                4300,
            );
    };
    if (grab().length) go();
    else {
        scrollToY(yAt(curScene(), 0.96));
        setTimeout(go, 2700);
    }
};
const say3 = (who, text) => {
    const to = () => ({ x: innerWidth * (innerWidth < 900 ? 0.12 : 0.3), y: innerHeight * 0.36 });
    guest(who, text, [
        { ms: 900, to },
        { ms: 3200, to },
        { ms: 700, to: out },
    ]);
};

let saber = false,
    ang = 0.35,
    pvx = 0,
    pvy = 0,
    lx = 0,
    ly = 0,
    lt = 0;
const blade = $("#me .blade"),
    SABERS = [
        [/roj|sith|\bred\b/i, "#FF2222"],
        [/verd|green/i, "#19C23C"],
        [/morad|p[uú]rp/i, "#A63BFF"],
        [/(?:)/, "#1E7BFF"],
    ];
function setSaber(on, q = "") {
    if (on && !HOVER) {
        say3("Old master", __('The lightsaber needs a mouse. Try "hyperspace"'));
        return;
    }
    if (on) blade.style.setProperty("--s", SABERS.find((s) => s[0].test(q))[1]);
    if (on && !saber) setTimeout(() => say3("Old master", __("Careful. Esc puts it away")), 500);
    if (!on && saber) setTimeout(() => say3("Old master", __('One more: type "hyperspace"')), 400);
    saber = on;
    document.body.classList.toggle("saber", on);
}
if (HOVER)
    addEventListener("pointermove", (e) => {
        if (!saber || e.pointerType !== "mouse") return;
        const t = performance.now(),
            d = Math.max(8, t - lt) / 1000;
        pvx = mix(pvx, (e.clientX - lx) / d, 0.5);
        pvy = mix(pvy, (e.clientY - ly) / d, 0.5);
        lx = e.clientX;
        ly = e.clientY;
        lt = t;
        if (Math.hypot(pvx, pvy) < 160 || $("dialog[open]")) return;
        const pts = [0.25, 0.55, 0.85, 1].map((k) => [lx + Math.sin(ang) * 150 * k, ly - Math.cos(ang) * 150 * k]);
        for (const p of grab()) {
            const r = p.f.getBoundingClientRect();
            if (!pts.some(([x, y]) => x > r.left && x < r.right && y > r.top && y < r.bottom)) continue;
            floats.delete(p);
            p.back = false;
            p.vx = clamp(pvx * 0.7, -1300, 1300);
            p.vy = clamp(pvy * 0.7, -1300, 1300);
            p.f.style.zIndex = 20;
            loose.add(p);
        }
    });
addEventListener("keydown", (e) => {
    if (e.key === "Escape" && saber && e.target !== inp && !$("dialog[open]")) setSaber(false);
});

let hyperOn = false;
function hyper() {
    const to = curScene() === contact ? home : contact,
        land = () => {
            const y = to === home ? 0 : yAt(to, 0.96);
            glide++;
            gliding = false;
            scrollTo(0, y);
            sy = scrollY;
        };
    if (REDUCED) {
        land();
        return;
    }
    if (hyperOn) return;
    hyperOn = true;
    const c = document.createElement("canvas");
    c.id = "hyper";
    c.width = innerWidth;
    c.height = innerHeight;
    document.body.append(c);
    const g = c.getContext("2d"),
        W = c.width,
        H = c.height,
        R = Math.hypot(W, H) / 2,
        st = [...Array(320)].map((_, i) => ({
            a: rnd(i) * 6.283,
            r: rnd(i + 400) * R,
            k: 0.4 + rnd(i + 900),
            c: i % 9 ? "#fff" : i % 2 ? "#FFBF2B" : "#FF9EB5",
        }));
    let t0 = 0,
        prev = 0,
        moved = false;
    g.lineCap = "round";
    const f = (t) => {
        t0 ||= t;
        const u = (t - t0) / 2300,
            dt = Math.min(0.05, (t - (prev || t)) / 1000);
        prev = t;
        if (u >= 1) {
            c.remove();
            hyperOn = false;
            return;
        }
        if (u > 0.6 && !moved) {
            moved = true;
            land();
        }
        c.style.opacity = Math.min(1, u * 9, (1 - u) * 5);
        g.fillStyle = "#1B1030";
        g.fillRect(0, 0, W, H);
        const v = 40 + R * 3.2 * Math.pow(clamp((u - 0.12) / 0.5), 3);
        for (const s of st) {
            s.r += v * s.k * dt * (0.3 + s.r / R);
            if (s.r > R * 1.1) s.r = 8 + rnd(s.a * 99 + t) * R * 0.35;
            const len = Math.min(s.r * 0.75, v * 0.09 * s.k),
                x = Math.cos(s.a),
                y = Math.sin(s.a);
            g.strokeStyle = s.c;
            g.lineWidth = 1 + (s.r / R) * 2.2;
            g.beginPath();
            g.moveTo(W / 2 + x * (s.r - len), H / 2 + y * (s.r - len));
            g.lineTo(W / 2 + x * (s.r + 1), H / 2 + y * (s.r + 1));
            g.stroke();
        }
        requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
}

const SECRET = [
    [/fuerza|\bforce\b/i, useForce],
    [/sable|saber/i, (q) => setSaber(!saber || /roj|verd|azul|morad|p[uú]rp|sith|\bred\b|green|blue/i.test(q), q)],
    [/hiper|hyper|velocidad de la luz|light ?speed/i, hyper],
    [/ord(en|er)\s*66/i, () => order66()],
    [
        /m[uú]sic|canci[oó]n|song|spotify|playlist/i,
        () => (canCall() ? openRoom() : say3("3 a.m.", __("Finish the page and I’ll call you"))),
    ],
];

/* ---------- order 66 ---------- */
let raid = null;
function order66() {
    if (raid) return;
    say3("Final commit", __("It will be done, my lord"));
    if (REDUCED) {
        document.body.classList.add("o66");
        setTimeout(() => document.body.classList.remove("o66"), 6000);
        return;
    }
    glide++;
    gliding = direct = false;
    if (saber) {
        saber = false;
        document.body.classList.remove("saber");
    }
    if (!done) scrollTo(0, sy);
    const r = (raid = {
        ships: [],
        bolts: [],
        sparks: [],
        burns: [],
        waves: [],
        falls: [],
        timers: [],
        queue: [],
        next: Infinity,
        shoot: false,
    });
    document.body.classList.add("raid");
    const pt = !done && $(".paint", curScene().el);
    if (pt) {
        const q = getComputedStyle(pt),
            n = (q.clipPath.match(/[0-9.]+/g) || [0]).map(Number);
        if (Math.max(...n) < 2) document.documentElement.style.background = q.backgroundColor;
    }
    const at = (ms, fn) =>
        r.timers.push(
            setTimeout(() => {
                if (raid === r) fn();
            }, ms),
        );
    at(1500, () => {
        // they turn red and reinforcements arrive
        document.body.classList.add("o66");
        for (const p of [...floats.keys(), ...loose]) rest(p);
        floats.clear();
        loose.clear();
        const c = (r.c = document.createElement("canvas"));
        c.id = "plasma";
        const k = (r.k = Math.min(2, devicePixelRatio || 1));
        c.width = innerWidth * k;
        c.height = innerHeight * k;
        document.body.append(c);
        r.g = c.getContext("2d");
        r.g.lineCap = "round";
        const seen = done
            ? []
            : Object.entries(curScene().cur)
                  .filter(([, q]) => q.v === 1)
                  .map(([n, q]) => [n, q.el.getBoundingClientRect()]);
        const names = [...new Set([...seen.map((s) => s[0]), ...TEAM])]
            .filter((n) => TEAM.includes(n))
            .slice(0, innerWidth < 900 ? 6 : 10);
        names.forEach((n, i) => {
            const el = cursorEl(n),
                s = seen.find((s) => s[0] === n),
                a = (i / names.length) * 6.283;
            live.append(el);
            r.ships.push({
                el,
                svg: $("svg", el),
                x: s ? s[1].left : innerWidth / 2 + Math.cos(a) * innerWidth * 0.75,
                y: s ? s[1].top : innerHeight / 2 + Math.sin(a) * innerHeight * 0.8,
                i,
                a: 0,
                kick: 0,
                ...post(i, names.length),
            });
        });
        document.body.classList.add("armed");
    });
    at(2500, () => {
        r.queue = targets();
        r.gap = clamp(4300 / (r.queue.length + 1), 110, 420);
        r.next = 0;
        r.shoot = true;
    });
}
const post = (i, n) => {
    const a = ((i + Math.random() * 0.7) / n) * 6.283;
    return {
        gx: innerWidth * (0.5 + Math.cos(a) * (0.3 + Math.random() * 0.14)),
        gy: innerHeight * (0.48 + Math.sin(a) * (0.28 + Math.random() * 0.14)),
    };
};
function targets() {
    const vis = (e) => {
        const q = e.getBoundingClientRect();
        return (
            q.width > 4 &&
            q.height > 4 &&
            q.bottom > 0 &&
            q.top < innerHeight &&
            q.right > 0 &&
            q.left < innerWidth &&
            e.checkVisibility({ visibilityProperty: true, opacityProperty: true })
        );
    };
    const alive = (e) => {
        const l = [e, ...$$("[data-r]", e)].filter((q) => q.matches("[data-r]"));
        return !l.length || l.some(vis);
    };
    const pool = [
        ...$$(".scene .fin .piece:not(.hid),.scene .fin .btn"),
        ...(done ? [] : $$(".raw>*", curScene().el).filter(alive)),
    ].filter(vis);
    const top = pool.filter((e) => !pool.some((o) => o !== e && o.contains(e)));
    for (let i = top.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [top[i], top[j]] = [top[j], top[i]];
    }
    const l = top.map((el) => ({ el }));
    if (!done) {
        const el = $("#dev");
        [0.3, 0.6, 1].forEach((k, i) => l.splice(Math.round(l.length * k), 0, { el, keep: i < 2 }));
    }
    return l;
}
function fire(r) {
    const t = r.queue.shift(),
        q = t.el.getBoundingClientRect(),
        j = t.keep ? 0.35 : 0.12;
    const x = clamp(q.left + q.width * (0.5 + (Math.random() - 0.5) * j * 2), 6, innerWidth - 6),
        y = clamp(q.top + q.height * (0.5 + (Math.random() - 0.5) * j * 2), 6, innerHeight - 6);
    r.n = (r.n || 0) + 1;
    const shoot = (s, X, Y, target) => {
        const D = Math.max(1, Math.hypot(X - s.x, Y - s.y));
        s.a = Math.atan2(Y - s.y, X - s.x);
        s.kick = 1;
        r.bolts.push({ x: s.x, y: s.y, tx: X, ty: Y, ux: (X - s.x) / D, uy: (Y - s.y) / D, d: D, p: 0, t: target });
    };
    const s = r.ships[r.n % r.ships.length];
    shoot(s, x, y, t);
    Object.assign(s, post(s.i + r.n, r.ships.length));
    if (r.n % 2)
        shoot(r.ships[(r.n + 3) % r.ships.length], x + (Math.random() - 0.5) * 160, y + (Math.random() - 0.5) * 160); // extra shots, just for show
    if (r.queue.length) return;
    r.shoot = false;
    const at = (ms, fn) =>
        r.timers.push(
            setTimeout(() => {
                if (raid === r) fn();
            }, ms),
        );
    const m = innerWidth < 900,
        A = () => ({ x: innerWidth * (m ? 0.08 : 0.17), y: innerHeight * (m ? 0.14 : 0.24) });
    at(1500, () => {
        r.ships.forEach((s, i) => {
            s.gx = i % 2 ? -160 : innerWidth + 160;
            s.gy = innerHeight * Math.random();
        });
        r.leave = true;
    });
    at(2300, () => {
        document.body.classList.remove("o66");
        r.ships.forEach((s) => s.el.remove());
        r.ships = [];
        r.client = guest("The client", __("I only asked to move the logo"), [
            { ms: 900, to: A },
            { ms: 10900, to: A },
            { ms: 700, to: out },
        ]);
    });
    at(3700, () => jediIn(r));
    at(5900, () => restore(r));
}
function smash(r, b) {
    for (let i = 0; i < (b.t ? 16 : 7); i++) {
        const a = Math.random() * 6.283,
            v = 90 + Math.random() * 430;
        r.sparks.push({
            x: b.tx,
            y: b.ty,
            vx: Math.cos(a) * v - b.ux * 120,
            vy: Math.sin(a) * v - 160,
            l: 0.35 + Math.random() * 0.5,
            c: i % 3 ? "#FF3B30" : "#FFD9A0",
        });
    }
    {
        const s = (b.t ? 20 : 11) + Math.random() * 12,
            n = 18;
        r.burns.push({
            x: b.tx,
            y: b.ty,
            s,
            h: 1,
            p: Array.from({ length: n }, (_, i) => {
                const a = (i / n) * 6.283 + Math.random() * 0.2,
                    l = s * (i % 2 ? 0.5 + Math.random() * 0.18 : 0.72 + Math.random() * 0.6);
                return [Math.cos(a) * l, Math.sin(a) * l];
            }),
        });
    }
    if (!b.t) return;
    const el = b.t.el,
        k = b.ux < 0 ? -1 : 1;
    if (b.t.keep) {
        el.animate(
            [
                { translate: "0 0" },
                { translate: `${k * 9}px 3px` },
                { translate: `${-k * 6}px -2px` },
                { translate: "0 0" },
            ],
            { duration: 280 },
        );
        return;
    }
    const q = el.getBoundingClientRect(),
        H = innerHeight - q.top + Math.hypot(q.width, q.height) + 20,
        dx = k * (40 + Math.random() * 150),
        rot = (Math.random() < 0.5 ? -1 : 1) * (q.width > 500 ? 14 + Math.random() * 18 : 40 + Math.random() * 120);
    if (el.id !== "dev") el.style.zIndex = 30;
    r.falls.push({
        el,
        dx,
        H,
        rot,
        an: el.animate(
            [
                { translate: "0 0", rotate: "0deg", easing: "cubic-bezier(.2,.7,.4,1)" },
                {
                    translate: `${dx * 0.35}px ${-26 - Math.random() * 30}px`,
                    rotate: rot * 0.18 + "deg",
                    offset: 0.22,
                    easing: "cubic-bezier(.5,0,.9,.6)",
                },
                { translate: `${dx}px ${H}px`, rotate: rot + "deg" },
            ],
            { duration: 1050 + Math.random() * 350, fill: "forwards" },
        ),
    });
    if (!done)
        curScene().stage.animate(
            [
                { translate: "0 0" },
                { translate: `${k * 5}px 3px` },
                { translate: `${-k * 3}px -2px` },
                { translate: "0 0" },
            ],
            { duration: 200 },
        );
}
/* the Jedi: a cursor with a hood */
let jedi = null;
const JEDI =
    '<svg viewBox="0 0 160 160" aria-hidden="true"><g class="saber66"><rect class="ray" x="131" y="-34" width="8" height="126" rx="4"/><path class="hilt" d="M130 92h10v30h-10z"/><path class="grip" d="M130 101h10M130 108h10"/></g><path class="robe" d="M80 6C110 22 119 50 113 78L132 152Q80 160 28 152L47 78C41 50 50 22 80 6Z"/><path class="dark" d="M80 20C100 36 106 60 100 88Q80 102 60 88C54 60 60 36 80 20Z"/><path class="body" d="M80 30 104 90 80 78 56 90Z"/><circle class="eye" cx="72" cy="63" r="5.6"/><circle class="eye" cx="88" cy="63" r="5.6"/><g class="pup"><circle cx="72" cy="63" r="2.7"/><circle cx="88" cy="63" r="2.7"/></g><path class="lid" d="M67 64q5 4 10 0M83 64q5 4 10 0"/><path class="tunic" d="M58 92 80 108 102 92 94 154Q80 156 66 154Z"/><path class="robe" d="M47 80 80 110 70 155Q48 156 28 152ZM113 80 80 110 90 155Q112 156 132 152Z"/><path class="belt" d="M68 130h24v9H68z"/><g class="armR"><path class="robe" d="M108 90 138 100 136 122 104 126Z"/><circle class="skin" cx="136" cy="111" r="7.5"/></g><g class="armL"><path class="robe" d="M52 90 22 104 26 125 56 124Z"/><circle class="skin" cx="22" cy="115" r="7.5"/></g></svg>';
function jediIn(r) {
    if (jedi) jedi.remove();
    const el = (jedi = document.createElement("div"));
    el.className = "jedi";
    el.innerHTML = `<div class="fig">${JEDI}</div><span class="tag"><span>Jedi</span><i>${__("May the revert be with you")}</i></span>`;
    live.append(el);
    el.offsetWidth;
    el.classList.add("in");
    r.timers.push(
        setTimeout(() => el.classList.add("lit"), 1000),
        setTimeout(() => el.classList.add("say"), 1250),
        setTimeout(() => el.classList.add("force"), 2050),
    );
}
const jediAt = () => {
    const q = $(".fig", jedi).getBoundingClientRect();
    return { x: q.left + q.width / 2, y: q.top + q.height / 2 };
};
/* the Force: everything rises, floats for a moment and goes back to its place */
function restore(r) {
    const l = [...r.falls].reverse(),
        n = l.length,
        at = (ms, fn) =>
            r.timers.push(
                setTimeout(() => {
                    if (raid === r) fn();
                }, ms),
            ),
        gap = Math.min(110, 1200 / n);
    [0, 450, 900, 1500].forEach((t) => at(t, () => r.waves.push({ ...jediAt(), r: 40 })));
    let end = 0;
    l.forEach((f, i) => {
        const big = f.el.id === "dev",
            wait = i * Math.min(35, 500 / n),
            land = 2300 + (big ? 1200 : i * gap) - wait,
            D = land + 620;
        end = Math.max(end, wait + D);
        const fx = big ? 26 : (Math.random() - 0.5) * 130,
            fy = big ? -14 : -18 - Math.random() * 70,
            fr = big ? 2.5 : (Math.random() - 0.5) * 26,
            old = f.an,
            up = Math.min(1350, land * 0.7) / D;
        f.an = f.el.animate(
            [
                { translate: `${f.dx}px ${f.H}px`, rotate: f.rot + "deg", easing: "cubic-bezier(.25,.7,.25,1)" },
                { translate: `${fx}px ${fy}px`, rotate: fr + "deg", offset: up, easing: "ease-in-out" },
                {
                    translate: `${fx * 0.8}px ${fy - 12}px`,
                    rotate: fr * 0.6 + "deg",
                    offset: land / D,
                    easing: "cubic-bezier(.5,0,.2,1)",
                },
                { translate: "0 0", rotate: "0deg" },
            ],
            { duration: D, delay: wait, fill: "both" },
        );
        old.cancel();
        f.an.onfinish = () => {
            if (raid !== r) return;
            f.an.cancel();
            f.el.style.zIndex = "";
            const q = f.el.getBoundingClientRect();
            for (let k = 0; k < 8; k++) {
                const a = Math.random() * 6.283,
                    v = 60 + Math.random() * 190;
                r.sparks.push({
                    x: q.left + q.width / 2 + Math.cos(a) * q.width * 0.4,
                    y: q.top + q.height / 2 + Math.sin(a) * q.height * 0.4,
                    vx: Math.cos(a) * v,
                    vy: Math.sin(a) * v - 120,
                    l: 0.3 + Math.random() * 0.3,
                    c: k % 3 ? "#1E7BFF" : "#FFFFFF",
                });
            }
        };
    });
    at(end + 250, () => {
        const el = jedi,
            c = r.client;
        endRaid(r, true);
        // farewell: the page is no longer blocked
        const go = (ms, fn) =>
            setTimeout(() => {
                if (jedi === el) fn();
            }, ms);
        el.classList.remove("force", "say");
        go(350, () => el.classList.remove("lit"));
        go(700, () => {
            if (guests.has(c)) $("i", c.el).textContent = __("And the logo?");
        });
        go(1900, () => el.classList.add("sigh"));
        go(3000, () => el.classList.remove("in"));
        go(3900, () => {
            el.remove();
            jedi = null;
        });
    });
}
function endRaid(r, won) {
    if (raid !== r) return;
    raid = null;
    r.timers.forEach(clearTimeout);
    r.falls.forEach(({ el, an }) => {
        an.cancel();
        el.style.zIndex = "";
    });
    r.ships.forEach((s) => s.el.remove());
    if (r.c) r.c.remove();
    if (!won) {
        if (jedi) {
            jedi.remove();
            jedi = null;
        }
        if (r.client) {
            r.client.el.remove();
            guests.delete(r.client);
        }
    }
    document.documentElement.style.background = "";
    document.body.classList.remove("raid", "armed", "o66");
}
/* the page does not scroll during the attack; Esc cancels it */
["wheel", "touchmove"].forEach((e) =>
    addEventListener(
        e,
        (ev) => {
            if (raid && ev.cancelable) ev.preventDefault();
        },
        { passive: false },
    ),
);
addEventListener(
    "keydown",
    (e) => {
        if (!raid) return;
        if (e.key === "Escape") endRaid(raid);
        if (!e.ctrlKey && !e.metaKey && !e.altKey && !/^F[0-9]/.test(e.key)) {
            e.preventDefault();
            e.stopImmediatePropagation();
        }
    },
    true,
);
function raidTick(ts, dt) {
    const r = raid;
    if (!r || !r.g) return;
    const g = r.g;
    if (r.shoot && ts >= r.next) {
        fire(r);
        r.next = ts + r.gap;
    }
    for (const s of r.ships) {
        const k = 1 - Math.exp(-dt * (r.leave ? 2.4 : 3.2));
        s.x += (s.gx - s.x) * k;
        s.y += (s.gy - s.y) * k;
        s.kick *= Math.exp(-dt * 9);
        s.el.style.transform = `translate(${(s.x - Math.cos(s.a) * s.kick * 16 + Math.sin(ts / 500 + s.i) * 4).toFixed(1)}px,${(s.y - Math.sin(s.a) * s.kick * 16 + Math.cos(ts / 600 + s.i) * 4).toFixed(1)}px)`;
        s.svg.style.rotate = (s.a * 57.3 + 135).toFixed(1) + "deg";
    }
    g.setTransform(r.k, 0, 0, r.k, 0, 0);
    g.clearRect(0, 0, innerWidth, innerHeight);
    // the Force wave heals each burn as it passes
    r.waves = r.waves.filter((w) => {
        w.r += dt * 820;
        for (const b of r.burns) if (!b.heal && Math.hypot(b.x - w.x, b.y - w.y) < w.r) b.heal = 1;
        return w.r < Math.hypot(innerWidth, innerHeight);
    });
    r.burns = r.burns.filter((b) => {
        if (b.heal) b.heal -= dt * 2.2;
        return b.heal === undefined || b.heal > 0;
    });
    for (const b of r.burns) {
        b.h = Math.max(0, b.h - dt * 0.45);
        const star = (k, c, o) => {
            g.globalAlpha = o;
            if (b.heal) k *= b.heal;
            g.fillStyle = c;
            g.beginPath();
            for (const [x, y] of b.p) g.lineTo(b.x + x * k, b.y + y * k);
            g.closePath();
            g.fill();
        };
        star(1.35, "#1B1030", 0.22);
        star(1, "#1B1030", 1);
        if (b.h > 0) {
            star(0.72, "#FF2A20", Math.min(1, b.h * 1.6));
            star(0.4, "#FFE3B8", Math.max(0, b.h * 2 - 1));
        }
    }
    g.globalAlpha = 1;
    for (const w of r.waves) {
        const o = Math.max(0, 1 - w.r / 900);
        for (const [lw, c, q] of [
            [26, "#1E7BFF", 0.16],
            [9, "#1E7BFF", 0.4],
            [3, "#FFFFFF", 0.95],
        ]) {
            g.globalAlpha = o * q;
            g.lineWidth = lw;
            g.strokeStyle = c;
            g.beginPath();
            g.arc(w.x, w.y, w.r, 0, 6.283);
            g.stroke();
        }
    }
    g.globalAlpha = 1;
    r.bolts = r.bolts.filter((b) => {
        b.p += dt * 1900;
        if (b.p >= b.d) {
            smash(r, b);
            return false;
        }
        const h = b.p,
            l = Math.max(0, h - 58),
            x0 = b.x + b.ux * l,
            y0 = b.y + b.uy * l,
            x1 = b.x + b.ux * h,
            y1 = b.y + b.uy * h;
        for (const [w, c] of [
            [20, "#FF2A2030"],
            [11, "#FF2A20a0"],
            [4, "#ffffff"],
        ]) {
            g.lineWidth = w;
            g.strokeStyle = c;
            g.beginPath();
            g.moveTo(x0, y0);
            g.lineTo(x1, y1);
            g.stroke();
        }
        return true;
    });
    r.sparks = r.sparks.filter((p) => {
        p.l -= dt;
        if (p.l <= 0) return false;
        p.vy += 900 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        g.globalAlpha = Math.min(1, p.l * 3);
        g.strokeStyle = p.c;
        g.lineWidth = 2.6;
        g.beginPath();
        g.moveTo(p.x, p.y);
        g.lineTo(p.x - p.vx * 0.022, p.y - p.vy * 0.022);
        g.stroke();
        return true;
    });
    g.globalAlpha = 1;
}

/* ---------- 3 a.m. and the music ---------- */
const psst = $("#psst"),
    room = $("#room"),
    list = $("#songs"),
    player = new Audio();
player.preload = "none";
$$(".dj").forEach(
    (e) =>
        (e.innerHTML =
            '<svg viewBox="0 0 80 84" aria-hidden="true"><path class="body" d="M40 15 66 74 40 62 14 74Z"/><circle class="eye" cx="32" cy="48" r="5.6"/><circle class="eye" cx="48" cy="48" r="5.6"/><g class="pup"><circle cx="32" cy="48" r="2.7"/><circle cx="48" cy="48" r="2.7"/></g><path class="lid" d="M27 49q5 4 10 0M43 49q5 4 10 0"/><path class="band" d="M20 46C12-6 68-6 60 46"/><rect class="cup" x="12" y="40" width="13" height="21" rx="6"/><rect class="cup" x="55" y="40" width="13" height="21" rx="6"/></svg>'),
);
const canCall = () =>
    !raid && !shipEl.classList.contains("on") && (done || (contact.t >= 0.955 && curScene() === contact));
let callAt = 0,
    calls = 0,
    visited = false,
    peek = false;
function callOut(ts) {
    const ok = canCall() && !hyperOn;
    if (ok !== peek) {
        peek = ok;
        psst.classList.toggle("on", ok);
        psst.tabIndex = ok ? 0 : -1;
        callAt = ts + (calls ? 9000 : 1500);
        if (ok) checkSpotify();
        else psst.classList.remove("call");
    }
    if (!ok || visited || calls >= 3 || ts < callAt || $("dialog[open]")) return;
    const k = ts - callAt,
        b = $("i", psst);
    if (k < 2300) {
        b.textContent = __("Psst, psst");
        psst.classList.add("call");
    } else if (k < 5200) b.textContent = spotify?.isPlaying ? __("I’m listening to something") : __("Over here");
    else {
        psst.classList.remove("call");
        calls++;
        callAt = ts + 13000;
    }
}
/* What I'm listening to on Spotify right now, or the last thing I played */
const LIVE = $("#spotify"),
    MOODS = [
        __("Don’t talk to me, I’m inspired"),
        __("If this is playing, something good is coming"),
        __("Shhh, I’m in the zone"),
        __("With this one the code works on the first try"),
    ];
let spotify = null;
async function checkSpotify() {
    if (document.hidden) return;
    try {
        const r = await fetch("/api/now-playing");
        spotify = (r.ok && (await r.json())) || spotify;
    } catch {
        // Offline: what was already there stays
    }
    if (!spotify) return;
    const { isPlaying, title, artist, url, cover } = spotify;
    $$("a", LIVE).forEach((a) => (a.href = url));
    $$("img", LIVE).forEach((im) => cover && im.src !== cover && (im.src = cover));
    $(".state", LIVE).textContent = isPlaying ? __("Playing right now on my Spotify") : __("The last thing I played on Spotify");
    $("div b", LIVE).textContent = title;
    $(".who", LIVE).textContent = artist;
    // The same song always gets the same comment
    $(".quip i", LIVE).textContent = MOODS[[...title].reduce((n, c) => n + c.codePointAt(0), 0) % MOODS.length];
    LIVE.classList.toggle("live", isPlaying);
    LIVE.hidden = false;
}
setInterval(() => room.open && checkSpotify(), 30000);

addEventListener("pointermove", (e) => {
    if (!peek && !room.open) return;
    $$(".dj").forEach((d) => {
        const r = d.getBoundingClientRect(),
            x = e.clientX - r.left - r.width / 2,
            y = e.clientY - r.top - r.height / 2,
            h = Math.hypot(x, y) || 1;
        $(".pup", d).style.transform = `translate(${(x / h) * 2.4}px,${(y / h) * 2.4}px)`;
    });
});

const LI = $$("li", list),
    SEG = 10;
let on = -1;
$$("img", list).forEach((im) => (im.onerror = () => (im.style.visibility = "hidden")));
function stopSong() {
    player.pause();
    if (on >= 0) {
        LI[on].classList.remove("on", "bad");
        $(".bar i", LI[on]).style.transform = "";
        $(".cover", LI[on]).setAttribute("aria-pressed", "false");
    }
    on = -1;
    room.classList.remove("playing");
}
function playSong(i) {
    const same = i === on;
    stopSong();
    if (same || i >= SONGS.length) return;
    on = i;
    const t = SONGS[i],
        li = LI[i];
    li.classList.add("on");
    $(".cover", li).setAttribute("aria-pressed", "true");
    li.scrollIntoView({ block: "nearest", behavior: REDUCED ? "auto" : "smooth" });
    player.src = t.audio;
    player.volume = 0;
    const from = () => {
        if (t.start) player.currentTime = t.start;
    };
    if (player.readyState) from();
    else player.addEventListener("loadedmetadata", from, { once: true });
    player
        .play()
        .then(() => {
            if (on === i) room.classList.add("playing");
        })
        .catch((e) => {
            if (on === i && e.name !== "AbortError") {
                li.classList.add("bad");
                room.classList.remove("playing");
            }
        });
}
function songTick() {
    if (on < 0) return;
    const e = player.currentTime - (SONGS[on].start || 0);
    player.volume = clamp(Math.min(e * 1.6, (SEG - e) * 0.9), 0, 1) * 0.85;
    $(".bar i", LI[on]).style.transform = `scaleX(${clamp(e / SEG)})`;
    if (e >= SEG || player.ended) playSong(on + 1);
}
LI.forEach((li, i) => ($(".cover", li).onclick = () => playSong(i)));
function openRoom() {
    if (room.open) return;
    visited = true;
    psst.classList.remove("call");
    const r = psst.getBoundingClientRect(),
        x = Math.max(0, r.left + r.width / 2),
        y = r.top + r.height / 2;
    if (saber) setSaber(false);
    room.showModal();
    checkSpotify();
    if (!REDUCED)
        room.animate(
            [
                { clipPath: `circle(0px at ${x}px ${y}px)` },
                { clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${x}px ${y}px)` },
            ],
            { duration: 750, easing: "cubic-bezier(.6,0,.2,1)" },
        );
}
psst.onclick = openRoom;
$(".back", room).onclick = () => room.close();
room.addEventListener("close", stopSong);
room.addEventListener(
    "wheel",
    (e) => {
        if (room.scrollHeight <= room.clientHeight) e.preventDefault();
    },
    { passive: false },
);
document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopSong();
});

function extras(ts, dt) {
    for (const [p, f] of floats) {
        const s = (ts - f.t0) / 1000,
            up = 60 + rnd(f.i + 3) * 90,
            k = f.i;
        if (s < 0) continue;
        if (s > 4.9) {
            floats.delete(p);
            rest(p);
            continue;
        }
        const rise = s < 4.1 ? io(clamp(s / 1.3)) : 1 - bounce(clamp((s - 4.1) / 0.8)),
            x0 = f.x * (1 - clamp(s / 1.3)),
            y0 = f.y * (1 - clamp(s / 1.3));
        p.ux = x0 + rise * (Math.sin(s * 1.3 + k) * 16 + (rnd(k + 8) - 0.5) * 50);
        p.uy = y0 - rise * (up + Math.sin(s * 1.7 + k * 2) * 14);
        p.f.style.zIndex = 15;
        p.f.style.rotate = (rise * (Math.sin(s * 1.1 + k) * 5 + (rnd(k + 20) - 0.5) * 10)).toFixed(2) + "deg";
    }
    for (const p of loose) {
        if (p.f.classList.contains("held")) {
            loose.delete(p);
            continue;
        }
        p.vx += (-70 * p.ux - 6.5 * p.vx) * dt;
        p.vy += (-70 * p.uy - 6.5 * p.vy) * dt;
        p.ux += p.vx * dt;
        p.uy += p.vy * dt;
        p.f.style.rotate = clamp(p.ux * 0.05, -14, 14).toFixed(2) + "deg";
        if (Math.abs(p.ux) + Math.abs(p.uy) < 0.6 && Math.hypot(p.vx, p.vy) < 8) {
            loose.delete(p);
            rest(p);
        }
    }
    if (saber) {
        pvx *= Math.exp(-dt * 7);
        pvy *= Math.exp(-dt * 7);
        ang = mix(ang, 0.35 + clamp(pvx / 1100, -1.3, 1.1), 1 - Math.exp(-dt * 14));
        blade.style.rotate = ang.toFixed(3) + "rad";
    }
    raidTick(ts, dt);
    callOut(ts);
    songTick();
}

/* ---------- the meeting ---------- */
if (done || MET || scrollY > 40) $("#plan").remove();
else playIntro({ cursorEl, setDone });

/* ---------- start ---------- */
document.body.classList.toggle("done", done);
document.body.classList.add("live");
let rz;
const re = () => {
    clearTimeout(rz);
    rz = setTimeout(() => {
        const a = SCENES.findLast((s) => s.top <= sy + VH * 0.5) || home,
            t = a.t;
        measure();
        if (!done && scrollY > 40) {
            scrollTo(0, yAt(a, t));
            sy = scrollY;
        }
    }, 120);
};
let lw = innerWidth;
addEventListener("resize", () => {
    if (innerWidth !== lw || innerWidth >= 900) {
        lw = innerWidth;
        re();
    }
});
measure();
requestAnimationFrame(frame);
document.fonts.ready.then(measure);
Promise.all([loadFont("800 40px", "--display"), loadFont("400 17px", "--text")])
    .then(() => setTimeout(measure, 60))
    .catch(() => {});
