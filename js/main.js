(function () {
  "use strict";

  const root = document.documentElement;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let typingToken = 0;

  // Monochrome alpha masks, tinted with theme colors via CSS mask-image.
  const LOGOS = {
    "Habitanto": "assets/logos/habitanto.png",
    "Tribal Worldwide Guatemala": "assets/logos/tribal.svg",
    "TAOTech Ideas": { src: "assets/logos/taotech.png", inset: "6px 5px" },
    "YakuPura": "assets/logos/yakupura.png",
  };

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };

  /* ---------- Rendering ---------- */

  function renderTimeline(jobs) {
    const list = document.getElementById("timeline");
    list.replaceChildren(
      ...jobs.map((job) => {
        const item = el("li", "job reveal");

        const meta = el("div", "job__meta");
        meta.append(el("span", "job__date", job.date), el("span", "job__place", job.place));

        const body = el("div");
        const head = el("div", "job__head");
        const entry = LOGOS[job.company];
        if (entry) {
          const logo = typeof entry === "string" ? entry : entry.src;
          const mark = el("span", "job__logo");
          mark.setAttribute("aria-hidden", "true");
          // Absolute URL: relative url() inside a custom property would resolve against the stylesheet.
          mark.style.setProperty("--logo", `url("${new URL(logo, document.baseURI).href}")`);
          if (entry.inset) mark.style.setProperty("--logo-inset", entry.inset);
          head.append(mark);
        }
        const title = el("div", "job__title");
        title.append(el("h3", "job__company", job.company), el("span", "job__role", job.role));
        head.append(title);

        const points = el("ul", "job__list");
        job.points.forEach((p) => points.append(el("li", null, p)));

        const chips = el("ul", "chips");
        job.stack.forEach((s) => chips.append(el("li", "chip", s)));

        body.append(head, points, chips);
        item.append(meta, body);
        return item;
      })
    );
  }

  function renderSkills(groups) {
    const grid = document.getElementById("skills-grid");
    grid.replaceChildren(
      ...groups.map((group) => {
        const card = el("article", "card skill-group reveal");
        card.append(el("p", "label mono", group.label));
        const chips = el("ul", "chips");
        group.items.forEach((s) => chips.append(el("li", "chip chip--tonal", s)));
        card.append(chips);
        return card;
      })
    );
  }

  /* ---------- Terminal typing ---------- */

  function terminalScript(t) {
    return [
      { cmd: "whoami", out: [["t-str", "Edwin Bravo"]] },
      {
        cmd: "cat profile.json",
        out: [
          ["", "{\n"],
          ["t-key", '  "role"'], ["", ": "], ["t-str", `"${t.role}"`], ["", ",\n"],
          ["t-key", '  "location"'], ["", ": "], ["t-str", `"${t.location}"`], ["", ",\n"],
          ["t-key", '  "focus"'], ["", ": "], ["t-str", `"${t.focus}"`], ["", ",\n"],
          ["t-key", '  "experience"'], ["", ": "], ["t-str", '"5+ yrs"'], ["", "\n}"],
        ],
      },
      { cmd: "ls stack/", out: [["t-muted", "laravel/  python/  nextjs/  vue/  fastapi/  flutter/  aws/"]] },
    ];
  }

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  async function runTerminal(t) {
    const token = ++typingToken;
    const term = document.getElementById("terminal");
    term.replaceChildren();
    const cursor = el("span", "t-cursor");
    const alive = () => token === typingToken;

    for (const step of terminalScript(t)) {
      term.append(el("span", "t-prompt", "$ "));
      const cmd = el("span");
      term.append(cmd, cursor);
      if (reducedMotion) {
        cmd.textContent = step.cmd;
      } else {
        for (const ch of step.cmd) {
          if (!alive()) return;
          cmd.textContent += ch;
          await sleep(55 + Math.random() * 60);
        }
        await sleep(250);
      }
      if (!alive()) return;
      term.append(document.createTextNode("\n"));
      step.out.forEach(([cls, text]) => term.append(cls ? el("span", cls, text) : document.createTextNode(text)));
      term.append(document.createTextNode("\n\n"));
      if (!reducedMotion) await sleep(400);
    }
    term.append(el("span", "t-prompt", "$ "), cursor);
  }

  /* ---------- Language ---------- */

  function setLanguage(lang) {
    const dict = window.I18N[lang] || window.I18N.es;
    root.lang = lang;
    localStorage.setItem("lang", lang);
    document.title = dict.ui.title;

    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const value = dict.ui[node.dataset.i18n];
      if (value != null) node.textContent = value;
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((node) => {
      const value = dict.ui[node.dataset.i18nAria];
      if (value != null) node.setAttribute("aria-label", value);
    });
    document.querySelectorAll("[data-lang]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.lang === lang));
    });
    document.getElementById("cv-link").href = dict.ui.cv;

    renderTimeline(dict.jobs);
    renderSkills(dict.skills);
    observeReveals();
    runTerminal(dict.terminal);
  }

  /* ---------- Theme ---------- */

  function setTheme(theme) {
    root.dataset.theme = theme;
    localStorage.setItem("theme", theme);
    document.querySelector("#theme-toggle .material-symbols-rounded").textContent =
      theme === "dark" ? "light_mode" : "dark_mode";
  }

  /* ---------- Scroll effects ---------- */

  let revealObserver;
  function observeReveals() {
    const targets = document.querySelectorAll(".reveal:not(.is-visible)");
    if (!("IntersectionObserver" in window) || reducedMotion) {
      targets.forEach((t) => t.classList.add("is-visible"));
      return;
    }
    revealObserver ??= new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          revealObserver.unobserve(e.target);
        }
      }),
      { threshold: 0.12 }
    );
    targets.forEach((t) => revealObserver.observe(t));
  }

  function trackActiveSection() {
    const links = [...document.querySelectorAll(".nav__item")];
    const sections = links.map((a) => document.querySelector(a.getAttribute("href")));
    const update = () => {
      const y = window.scrollY + window.innerHeight * 0.35;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let active = -1;
      sections.forEach((s, i) => { if (s && s.offsetTop <= y) active = i; });
      if (atBottom) active = sections.length - 1;
      links.forEach((a, i) => a.classList.toggle("is-active", i === active));
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  /* ---------- Init ---------- */

  document.querySelectorAll("[data-lang]").forEach((btn) =>
    btn.addEventListener("click", () => setLanguage(btn.dataset.lang))
  );
  document.getElementById("theme-toggle").addEventListener("click", () =>
    setTheme(root.dataset.theme === "dark" ? "light" : "dark")
  );
  document.getElementById("year").textContent = new Date().getFullYear();

  document.querySelectorAll(".stat, .about__text, .edu .card, .contact__card").forEach((n) => n.classList.add("reveal"));

  setTheme(root.dataset.theme || "dark");
  setLanguage(root.lang === "en" ? "en" : "es");
  trackActiveSection();
})();
