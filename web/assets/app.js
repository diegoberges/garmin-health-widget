// Garmin Health Widget website: i18n, install step tracker and copy button. One HTML, one script, texts in /i18n/<lang>.json.
const LANGS = ["es", "en"];
let dict = {};

function pickLang() {
  const fromPath = location.pathname.split("/").filter(Boolean)[0];
  if (LANGS.includes(fromPath)) return fromPath;
  const saved = localStorage.getItem("lang");
  if (LANGS.includes(saved)) return saved;
  const nav = (navigator.languages || [navigator.language || "en"]).map((l) => l.slice(0, 2).toLowerCase());
  return nav.find((l) => LANGS.includes(l)) || "en";
}

const t = (key) => key.split(".").reduce((o, k) => (o == null ? o : o[k]), dict) ?? key;

function apply(lang) {
  document.documentElement.lang = lang;
  for (const el of document.querySelectorAll("[data-i18n]")) el.textContent = t(el.dataset.i18n);
  // Only our own translation files are inserted as HTML (links, <strong>, <kbd>…).
  for (const el of document.querySelectorAll("[data-i18n-html]")) el.innerHTML = t(el.dataset.i18nHtml);
  for (const el of document.querySelectorAll("[data-i18n-attr]")) {
    for (const pair of el.dataset.i18nAttr.split(";")) {
      const [attr, key] = pair.split(":").map((s) => s.trim());
      el.setAttribute(attr, t(key));
    }
  }
  document.title = t("meta.title");
  const other = lang === "es" ? "en" : "es";
  const sw = document.querySelector(".lang-switch");
  sw.href = `/${other}`;
  sw.hreflang = other;
  sw.lang = other;
  sw.textContent = other.toUpperCase();
  document.documentElement.classList.add("i18n-ready");
  markStep(currentStep);
}

async function load(lang) {
  // The HTML is already in Spanish: show it without waiting for the file.
  if (lang === "es") document.documentElement.classList.add("i18n-ready");
  const res = await fetch(`/i18n/${lang}.json`);
  if (!res.ok) throw new Error(`i18n ${res.status}`);
  dict = await res.json();
  apply(lang);
}

// Remember an explicit language choice for visits to "/".
document.addEventListener("click", (event) => {
  const sw = event.target.closest(".lang-switch");
  if (sw) localStorage.setItem("lang", sw.lang);
});

// Mockup parts that two widgets share are written once in the HTML and copied here, before translating.
for (const el of document.querySelectorAll("[data-copy-of]")) {
  el.append(...document.getElementById(el.dataset.copyOf).cloneNode(true).childNodes);
}

load(pickLang()).catch(() => document.documentElement.classList.add("i18n-ready"));

// ---------- Widgets: mockup theme preview ----------

const devicesRail = document.querySelector(".devices");
const themeTabs = [...document.querySelectorAll(".theme-tab")];

if (devicesRail && themeTabs.length) {
  document.addEventListener("click", (event) => {
    const tab = event.target.closest(".theme-tab");
    if (!tab) return;
    const theme = tab.dataset.theme;
    if (!theme) return;
    devicesRail.dataset.widgetTheme = theme;
    for (const btn of themeTabs) btn.setAttribute("aria-pressed", String(btn === tab));
  });
}

// ---------- FAQ: links to a collapsed section open it ----------

function openDetails(hash) {
  const target = hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
  if (target instanceof HTMLDetailsElement) target.open = true;
}
openDetails(location.hash);
window.addEventListener("hashchange", () => openDetails(location.hash));
// A click on a link to the hash already in the address bar fires no hashchange: open it before the browser scrolls.
document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (link) openDetails(link.hash);
});

// ---------- Install: which step you are on ----------

const steps = [...document.querySelectorAll(".steps > li")];
let currentStep = 0;

function markStep(index) {
  currentStep = index;
  steps.forEach((li, i) => {
    li.classList.toggle("is-done", i < index);
    li.classList.toggle("is-current", i === index);
    if (i === index) li.setAttribute("aria-current", "step");
    else li.removeAttribute("aria-current");
  });
  const title = steps[index]?.querySelector("h3")?.textContent ?? "";
  const progress = String(((index + 1) * 100) / steps.length);
  for (const el of document.querySelectorAll(".progress")) el.style.setProperty("--v", progress);
  for (const el of document.querySelectorAll("[data-step-num]")) el.textContent = String(index + 1);
  for (const el of document.querySelectorAll("[data-step-title]")) el.textContent = title;
}

if (steps.length && "IntersectionObserver" in window) {
  document.querySelector(".steps").dataset.tracking = "";
  // The step crossing the upper band of the screen is the one you are reading.
  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).map((entry) => steps.indexOf(entry.target));
      if (visible.length) markStep(Math.min(...visible));
      // Back above the list: start again at step 1 instead of keeping the last step read.
      else if (steps[0].getBoundingClientRect().top > innerHeight * 0.15) markStep(0);
    },
    { rootMargin: "-15% 0px -75% 0px" },
  );
  for (const li of steps) observer.observe(li);
}

const doneBlock = document.querySelector(".done");
if (doneBlock && "IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  // The rings wait empty (CSS) so they draw once instead of showing full first.
  doneBlock.dataset.draw = "";
  const doneObserver = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      doneObserver.disconnect();
      doneBlock.classList.add("is-drawn");
    },
    { threshold: 0.2 },
  );
  doneObserver.observe(doneBlock);
}

// ---------- Copy button (Invoker Commands with a click fallback) ----------

const timers = new WeakMap();
let lastMessage = "";

function report(button, ok) {
  const tip = button.nextElementSibling; // role="status" bubble
  clearTimeout(timers.get(button));
  button.removeAttribute("data-copied");
  button.removeAttribute("data-failed");
  let message = ok ? t("copy.ok") : t("copy.fail");
  if (message === lastMessage) message += " "; // VoiceOver skips identical repeats
  lastMessage = message;
  tip.textContent = "";
  void button.offsetWidth;
  button.setAttribute(ok ? "data-copied" : "data-failed", "");
  button.textContent = ok ? t("copy.done") : t("copy.label");
  requestAnimationFrame(() => (tip.textContent = message));
  // A failure stays long enough to follow its instruction; the next attempt clears it at once.
  timers.set(
    button,
    setTimeout(
      () => {
        button.removeAttribute("data-copied");
        button.removeAttribute("data-failed");
        button.textContent = t("copy.label");
        tip.textContent = "";
      },
      ok ? 2000 : 10000,
    ),
  );
}

async function copy(button, target) {
  const text = target.textContent.trim();
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    report(button, true);
  } catch {
    target.closest("details")?.setAttribute("open", "");
    // Select the code so copying by hand is one long-press away.
    getSelection()?.selectAllChildren(target);
    report(button, false);
  }
}

if ("CommandEvent" in window) {
  document.addEventListener(
    "command",
    (event) => {
      if (event.command === "--copy") copy(event.source, event.target);
    },
    true,
  );
} else {
  document.addEventListener("click", (event) => {
    if (event.defaultPrevented) return;
    const button = event.target.closest('button[command="--copy"]');
    if (!button) return;
    const target = document.getElementById(button.getAttribute("commandfor"));
    if (target) copy(button, target);
  });
}
