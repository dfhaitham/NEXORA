/* Mounts the production bundle in jsdom and drives real interactions. */
import { readFileSync } from "node:fs";
import { JSDOM, VirtualConsole } from "jsdom";

const raw = readFileSync("dist/index.html", "utf8");
const m = raw.match(/<script type="module" crossorigin>([\s\S]*?)<\/script>/);
if (!m) {
  console.log("could not locate inlined bundle");
  process.exit(1);
}
const code = m[1];
// jsdom cannot execute module scripts; move the classic bundle after #root.
// use a function replacement so `$&`/`` $` `` patterns inside the bundle are not expanded
const html = raw.replace(m[0], "").replace("</body>", () => `<script>${code}</script></body>`);

const errors = [];
const vc = new VirtualConsole();
vc.on("jsdomError", (e) => errors.push("jsdomError: " + (e.stack || e.message)));
vc.on("error", (...a) => errors.push("console.error: " + a.join(" ")));
vc.on("warn", (...a) => {
  const s = a.join(" ");
  if (/Warning:/.test(s)) errors.push("react warning: " + s);
});

const dom = new JSDOM(html, {
  url: "http://localhost:5173/",
  runScripts: "dangerously",
  pretendToBeVisual: true,
  virtualConsole: vc,
  beforeParse(window) {
    window.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
    window.matchMedia = () => ({
      matches: false,
      addEventListener() {},
      removeEventListener() {},
      addListener() {},
      removeListener() {},
    });
    window.scrollTo = () => {};
    window.URL.createObjectURL = () => "blob:x";
    window.URL.revokeObjectURL = () => {};
    window.SVGElement.prototype.getBBox = () => ({ x: 0, y: 0, width: 0, height: 0 });
    window.Element.prototype.scrollIntoView = function () {};
    // jsdom has no layout engine — give elements a size so ResponsiveContainer measures
    const size = (proto, prop, value) =>
      Object.defineProperty(proto, prop, { get: () => value, configurable: true });
    size(window.HTMLElement.prototype, "clientWidth", 860);
    size(window.HTMLElement.prototype, "clientHeight", 260);
    size(window.HTMLElement.prototype, "offsetWidth", 860);
    size(window.HTMLElement.prototype, "offsetHeight", 260);
    size(window.Element.prototype, "clientWidth", 860);
    size(window.Element.prototype, "clientHeight", 260);
    size(window.Element.prototype, "offsetWidth", 860);
    size(window.Element.prototype, "offsetHeight", 260);
    window.addEventListener("error", (e) => errors.push("window.onerror: " + e.message));
  },
});

const { window } = dom;
const { document } = window;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (sel) => document.querySelector(sel);
const qa = (sel) => [...document.querySelectorAll(sel)];
const byText = (sel, text) => qa(sel).find((el) => el.textContent.trim().includes(text));
const typeInto = (el, text) => {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  setter.call(el, text);
  el.dispatchEvent(new window.Event("input", { bubbles: true }));
};
const results = [];
const check = (name, cond, extra = "") => {
  results.push(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? " — " + extra : ""}`);
};

await sleep(1400); // boot skeleton -> dashboard

check("app mounted", q("#root").children.length > 0);
check("sidebar present", !!q(".nx-sidebar"));
check("topbar present", !!q(".nx-topbar"));
check("mission strip rendered", !!q(".mission-strip"));
check("stat cards rendered", qa(".stat-value").length === 4, `${qa(".stat-value").length} found`);
check("clock ticking", /\d{2}:\d{2}:\d{2}/.test(q(".nx-topbar")?.textContent || ""));
check(
  "chart mounted",
  qa(".recharts-surface").length > 0,
  `${qa(".recharts-surface").length} surfaces, ${qa(".recharts-bar-rectangle").length} bars (jsdom has no layout)`
);

// --- navigation ---
qa(".nav-item")
  .find((b) => b.textContent.includes("My Tasks"))
  ?.click();
await sleep(200);
check("nav -> My Tasks", !!byText("h2", "My Tasks"));

// --- add task through the control deck ---
byText("button", "Add task")?.click();
await sleep(200);
const dialog = q('[role="dialog"]');
check("task dialog opens", !!dialog);
const titleInput = dialog?.querySelector("#task-title");
if (titleInput) {
  typeInto(titleInput, "Smoke test task from jsdom");
  await sleep(80);
  dialog.querySelector('button[type="submit"]')?.click();
  await sleep(300);
}
check("task created", document.body.textContent.includes("Smoke test task from jsdom"));
check("toast shown", !!q(".nx-toast"));

// --- kanban ---
qa(".segmented button")
  .find((b) => b.textContent.includes("Kanban"))
  ?.click();
await sleep(200);
check("kanban columns", qa(".kanban-col").length === 3, `${qa(".kanban-col").length}`);
check("kanban cards", qa(".kanban-card").length > 3, `${qa(".kanban-card").length} cards`);

// --- create a task straight from the Completed column ---
const colAddBtns = qa(".kanban-col header .icon-btn");
check("kanban column add buttons", colAddBtns.length === 3, `${colAddBtns.length}`);
colAddBtns[2]?.click();
await sleep(250);
const dlg2 = q('[role="dialog"]');
const statusSel = dlg2?.querySelector("#task-status");
check("kanban add presets status", statusSel?.value === "done", `status=${statusSel?.value}`);
if (dlg2) {
  typeInto(dlg2.querySelector("#task-title"), "Completed column task");
  await sleep(80);
  dlg2.querySelector('button[type="submit"]')?.click();
  await sleep(350);
}
const doneCol = qa(".kanban-col")[2];
check(
  "task landed in Completed column",
  !!doneCol && doneCol.textContent.includes("Completed column task")
);

// --- dashboard reflects new task ---
qa(".nav-item")
  .find((b) => b.textContent.includes("Dashboard"))
  ?.click();
await sleep(1100); // let the count-up settle
check("back to dashboard", !!q(".mission-strip"));
const totals = qa(".stat-value");
check(
  "total tasks incremented",
  totals[0] && Number(totals[0].textContent) >= 15,
  totals[0]?.textContent
);

// --- notification centre ---
qa(".nx-topbar button")
  .find((b) => (b.getAttribute("aria-label") || "").includes("Notifications"))
  ?.click();
await sleep(150);
check("notification panel opens", document.body.textContent.includes("Mark all read"));
qa(".nx-topbar button")
  .find((b) => (b.getAttribute("aria-label") || "").includes("Notifications"))
  ?.click();

// --- settings: theme ---
qa(".nav-item")
  .find((b) => b.textContent.includes("Settings"))
  ?.click();
await sleep(200);
check("settings page", !!byText("h2", "Settings"));
const lightBtn = byText("button", "Light");
const before = document.documentElement.dataset.theme;
lightBtn?.click();
await sleep(200);
check(
  "light theme applied",
  document.documentElement.dataset.theme === "light",
  `clicked=${!!lightBtn} ${before} -> ${document.documentElement.dataset.theme}`
);
byText("button", "Dark")?.click();
await sleep(100);
check("back to dark", document.documentElement.dataset.theme === "dark");

// --- assistant chat ---
qa(".nav-item")
  .find((b) => b.textContent.includes("Assistant"))
  ?.click();
await sleep(200);
const chatInput = q("#chat-input");
check("assistant input", !!chatInput);
if (chatInput) {
  typeInto(chatInput, "Show my pending tasks");
  await sleep(80);
  q('button[aria-label="Send"]')?.click();
  await sleep(2200);
}
check(
  "assistant replied",
  qa(".bubble-ai").length > 0 && document.body.textContent.includes("still open"),
  `${qa(".bubble-ai").length} assistant bubbles`
);

// --- language switch: Arabic + RTL ---
qa(".nav-item")
  .find((b) => b.textContent.includes("Settings"))
  ?.click();
await sleep(250);
byText("button", "AR")?.click();
await sleep(300);
check("arabic + rtl applied", document.documentElement.dir === "rtl" && document.documentElement.lang === "ar");
check(
  "arabic nav labels",
  (q(".nx-sidebar")?.textContent || "").includes("لوحة التحكم"),
  (q(".nx-sidebar")?.textContent || "").slice(0, 40)
);
check("app still renders in rtl", qa(".nav-item").length >= 7, `${qa(".nav-item").length} nav items`);
byText("button", "EN")?.click();
await sleep(200);
check("back to ltr", document.documentElement.dir === "ltr");

// --- persistence ---
const stored = window.localStorage.getItem("nexora.tasks.v1");
check("tasks persisted to localStorage", !!stored && stored.includes("Smoke test task from jsdom"));

console.log(results.join("\n"));
const fails = results.filter((r) => r.startsWith("FAIL")).length;
if (errors.length) {
  console.log("\n--- runtime errors/warnings ---");
  console.log([...new Set(errors)].slice(0, 12).join("\n"));
}
console.log(`\n${results.length - fails}/${results.length} checks passed`);
process.exit(fails === 0 && errors.length === 0 ? 0 : 1);
