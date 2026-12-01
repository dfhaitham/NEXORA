/* Finds chrome text that is still English while the app is in Arabic mode. */
import { readFileSync } from "node:fs";
import { JSDOM, VirtualConsole } from "jsdom";

const raw = readFileSync("dist/index.html", "utf8");
const m = raw.match(/<script type="module" crossorigin>([\s\S]*?)<\/script>/);
const code = m[1];
const html = raw.replace(m[0], "").replace("</body>", () => `<script>${code}</script></body>`);

const errors = [];
const vc = new VirtualConsole();
vc.on("jsdomError", (e) => errors.push("jsdomError: " + (e.message || e)));

const dom = new JSDOM(html, {
  url: "http://localhost:5173/",
  runScripts: "dangerously",
  pretendToBeVisual: true,
  virtualConsole: vc,
  beforeParse(window) {
    window.localStorage.setItem("nexora.prefs.v1", JSON.stringify({ lang: "ar" }));
    window.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
    window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
    window.scrollTo = () => {};
    window.Element.prototype.scrollIntoView = function () {};
    const size = (proto, prop, value) => Object.defineProperty(proto, prop, { get: () => value, configurable: true });
    ["clientWidth", "clientHeight", "offsetWidth", "offsetHeight"].forEach((p) => size(window.HTMLElement.prototype, p, 800));
    window.SVGElement.prototype.getBBox = () => ({ x: 0, y: 0, width: 0, height: 0 });
    window.addEventListener("error", (e) => errors.push("window.onerror: " + e.message));
  },
});

const { window } = dom;
const { document } = window;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const hasArabic = (s) => /[\u0600-\u06FF]/.test(s);
const seen = new Map();

const SELECTORS = "button, .legend, .tag, label, option, h1, h2, [aria-label], .err-text, .empty, .notif-item, .kbd";

function collect(scope) {
  scope.querySelectorAll(SELECTORS).forEach((el) => {
    if (el.closest("[aria-hidden='true']")) return;
    const parts = [];
    if (el.getAttribute("aria-label")) parts.push(el.getAttribute("aria-label"));
    if (el.getAttribute("title")) parts.push(el.getAttribute("title"));
    if (el.getAttribute("placeholder")) parts.push(el.getAttribute("placeholder"));
    // direct text only, so nested translated children are not re-reported
    let own = "";
    el.childNodes.forEach((n) => {
      if (n.nodeType === 3) own += n.textContent;
    });
    if (own.trim()) parts.push(own);
    parts.forEach((p) => {
      const s = p.replace(/\s+/g, " ").trim();
      if (!s || hasArabic(s)) return;
      if (!/[A-Za-z]{2,}/.test(s)) return;
      if (!seen.has(s)) seen.set(s, el.tagName.toLowerCase() + "." + (el.className || "").toString().split(" ")[0]);
    });
  });
}

await sleep(1300);
collect(document);

const navs = [...document.querySelectorAll(".nx-sidebar .nav-item")].slice(0, 7);
for (const n of navs) {
  n.click();
  await sleep(350);
  collect(document);
}

// open the task dialog (labels + placeholders)
const add = [...document.querySelectorAll("button")].find((b) => /Add task|إضافة مهمة/.test(b.textContent));
if (add) {
  add.click();
  await sleep(300);
  collect(document);
  document.querySelector('[role="dialog"] button[aria-label]')?.click();
  await sleep(200);
}

// notification centre
[...document.querySelectorAll(".nx-topbar button")]
  .find((b) => (b.getAttribute("aria-label") || "").includes("Notifications"))
  ?.click();
await sleep(250);
collect(document);

const WHITELIST = new Set([
  "NEXORA", "EN", "AR", "ESC", "Ctrl K", "v1.0.0", "1.0.0", "JSON", "KB", "AI",
  "↑↓", "↵", "24H", "12H", "01", "02", "03", "OK",
]);
const leftovers = [...seen.entries()].filter(([s]) => {
  if (WHITELIST.has(s)) return false;
  if (/^[\d\s.,:%/·\-+]+$/.test(s)) return false;
  return true;
});

console.log(`Arabic mode — ${leftovers.length} English string(s) still visible:\n`);
leftovers.forEach(([s, where]) => console.log(`  [${where}]  ${s}`));
if (errors.length) console.log("\nerrors:\n" + [...new Set(errors)].slice(0, 6).join("\n"));
process.exit(0);
