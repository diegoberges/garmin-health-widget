// Garmin Health Widget website: i18n, mockup theme, reveal on scroll and copy button. One HTML, one script, texts in /i18n/<lang>.json.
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
  sw.setAttribute("aria-label", t("nav.langOther"));
  document.documentElement.classList.add("i18n-ready");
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

load(pickLang()).catch(() => document.documentElement.classList.add("i18n-ready"));

// ---------- Widgets: mockup theme preview (both, white or black) ----------

const devicesRail = document.querySelector(".devices");
const themeTabs = [...document.querySelectorAll(".theme-tab")];

if (devicesRail && themeTabs.length) {
  const show = (theme) => {
    devicesRail.dataset.widgetTheme = theme;
    for (const btn of themeTabs) btn.setAttribute("aria-pressed", String(btn.dataset.theme === theme));
  };
  // The widgets start in this device's light or dark mode, as iOS draws them, and follow it until a tab is chosen.
  const darkMode = window.matchMedia?.("(prefers-color-scheme: dark)");
  let chosen = false;
  const followMode = () => chosen || show(darkMode?.matches ? "black" : "white");
  followMode();
  darkMode?.addEventListener?.("change", followMode);

  document.addEventListener("click", (event) => {
    const theme = event.target.closest(".theme-tab")?.dataset.theme;
    if (!theme) return;
    chosen = true;
    show(theme);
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

// ---------- Motion: tiles rise into place as they arrive ----------

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const tiles = [...document.querySelectorAll(".reveal")];

if (tiles.length && "IntersectionObserver" in window && !reduceMotion) {
  // Without this class every tile stays visible: hiding them is only safe when something will show them again.
  document.documentElement.classList.add("motion");
  // Neighbours in a row arrive one after another.
  for (const group of document.querySelectorAll(".widget-grid, .w-side, .facts, .steps")) {
    const row = [...group.querySelectorAll(":scope > .reveal")];
    for (const [i, el] of row.entries()) el.style.setProperty("--d", String(i % 3));
  }
  const tileObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("in");
        tileObserver.unobserve(entry.target);
      }
    },
    { threshold: 0.12 },
  );
  for (const el of tiles) tileObserver.observe(el);
}

const doneBlock = document.querySelector(".done");
if (doneBlock && "IntersectionObserver" in window && !reduceMotion) {
  // The check waits undrawn (CSS) so it draws once instead of showing complete first.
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
