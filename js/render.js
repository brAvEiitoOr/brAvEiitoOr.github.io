/**
 * HTML templates shared by the browser (main.js) and the prerender script
 * (scripts/prerender.mjs), so the static markup and the JS-rendered markup
 * always come from the same source.
 */
(function (global) {
  "use strict";

  // Monochrome alpha masks, tinted with theme colors via CSS mask-image.
  // Root-relative paths: a relative url() inside a custom property would
  // resolve against the stylesheet (css/) instead of the page.
  const LOGOS = {
    "Casabaca": { src: "/assets/logos/casabaca.svg", inset: "6px 5px" },
    "Habitanto": { src: "/assets/logos/habitanto.png" },
    "Tribal Worldwide Guatemala": { src: "/assets/logos/tribal.png", inset: "10px 6px" },
    "TAOTech Ideas": { src: "/assets/logos/taotech.png", inset: "6px 5px" },
    "YakuPura": { src: "/assets/logos/yakupura.png" },
  };

  const esc = (value) =>
    String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  const chips = (items, className) =>
    `<ul class="chips">${items.map((s) => `<li class="${className}">${esc(s)}</li>`).join("")}</ul>`;

  function logo(company) {
    const entry = LOGOS[company];
    if (!entry) return "";
    let style = `--logo:url('${entry.src}')`;
    if (entry.inset) style += `;--logo-inset:${entry.inset}`;
    return `<span class="job__logo" aria-hidden="true" style="${esc(style)}"></span>`;
  }

  function timeline(jobs, { reveal = false } = {}) {
    const cls = reveal ? "job reveal" : "job";
    return jobs
      .map(
        (job) => `
<li class="${cls}">
  <div class="job__meta"><span class="job__date">${esc(job.date)}</span><span class="job__place">${esc(job.place)}</span></div>
  <div>
    <div class="job__head">${logo(job.company)}<div class="job__title"><h3 class="job__company">${esc(job.company)}</h3><span class="job__role">${esc(job.role)}</span></div></div>
    <ul class="job__list">${job.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
    ${chips(job.stack, "chip")}
  </div>
</li>`
      )
      .join("");
  }

  function skills(groups, { reveal = false } = {}) {
    const cls = reveal ? "card skill-group reveal" : "card skill-group";
    return groups
      .map(
        (group) => `
<article class="${cls}">
  <p class="label mono">${esc(group.label)}</p>
  ${chips(group.items, "chip chip--tonal")}
</article>`
      )
      .join("");
  }

  global.Render = { timeline, skills };
})(typeof window !== "undefined" ? window : globalThis);
