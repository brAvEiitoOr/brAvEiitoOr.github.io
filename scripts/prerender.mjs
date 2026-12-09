#!/usr/bin/env node
/**
 * Injects the Spanish experience and skills markup into index.html so the
 * content is visible to crawlers and link-preview bots that do not run JS.
 *
 * Source of truth: js/i18n.js (content) + js/render.js (templates).
 * Run after editing either file:  node scripts/prerender.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => readFileSync(join(root, file), "utf8");

const context = { window: {} };
context.globalThis = context.window;
vm.createContext(context);
vm.runInContext(read("js/i18n.js"), context);
vm.runInContext(read("js/render.js"), context);

const { I18N, Render } = context.window;
const lang = "es"; // matches <html lang="es"> default
const blocks = {
  timeline: Render.timeline(I18N[lang].jobs),
  skills: Render.skills(I18N[lang].skills),
};

let html = read("index.html");
for (const [name, markup] of Object.entries(blocks)) {
  const pattern = new RegExp(`(<!-- prerender:${name} -->)[\\s\\S]*?(<!-- /prerender:${name} -->)`);
  if (!pattern.test(html)) throw new Error(`Missing prerender markers for "${name}" in index.html`);
  html = html.replace(pattern, (_, open, close) => `${open}${markup}\n${close}`);
}

writeFileSync(join(root, "index.html"), html);
console.log(`Prerendered ${Object.keys(blocks).join(", ")} (${lang}) into index.html`);
