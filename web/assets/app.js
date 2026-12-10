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

// ---------- Hero: the three figures count up with their rings ----------

let counted = false;

function countUp() {
  if (counted) return;
  counted = true;
  const panel = document.querySelector(".ring-values");
  if (!panel || !("IntersectionObserver" in window)) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const run = () => {
    const figures = [...panel.querySelectorAll("dd")].map((dd) => {
      const final = dd.firstChild.textContent;
      const box = document.createElement("b");
      box.className = "count";
      box.dataset.final = final;
      box.textContent = "0";
      dd.firstChild.replaceWith(box);
      // The text carries the language's own thousands separator: "7.643" or "7,643".
      return { box, final, value: Number(final.replace(/\D/g, "")), separator: final.match(/\D/)?.[0] ?? "" };
    });
    const start = performance.now();
    const tick = (now) => {
      let running = false;
      figures.forEach(({ box, final, value, separator }, i) => {
        const time = Math.min(1, Math.max(0, (now - start - 120 - i * 140) / 1400));
        if (time === 1) {
          if (box.isConnected) box.replaceWith(final);
          return;
        }
        running = true;
        const current = Math.round(value * (1 - (1 - time) ** 4));
        box.textContent = String(current).replace(/\B(?=(\d{3})+$)/g, separator);
      });
      if (running) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  // On phones the figures start below the fold: keep final numbers until they are seen.
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    run();
  });
  observer.observe(panel);
}

function apply(lang) {
  document.documentElement.lang = lang;
  for (const el of document.querySelectorAll("[data-i18n]")) el.textContent = t(el.dataset.i18n);
  // Only our own translation files are inserted as HTML (links, <strong>, <kbd>…).
  // A figure that is already counting (Spanish page, shown before its file arrives) keeps its own text.
  for (const el of document.querySelectorAll("[data-i18n-html]")) {
    if (!el.querySelector(".count")) el.innerHTML = t(el.dataset.i18nHtml);
  }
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
  countUp();
  markStep(currentStep);
}

async function load(lang) {
  // The HTML is already in Spanish: show it without waiting for the file.
  if (lang === "es") {
    document.documentElement.classList.add("i18n-ready");
    countUp();
  }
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

// ---------- Widgets: mockup theme preview + mobile carousel switcher ----------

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

const deviceItems = [...document.querySelectorAll(".devices > .device")];
const deviceTabs = [...document.querySelectorAll(".device-tab")];

function markDevice(index) {
  deviceTabs.forEach((tab, i) => {
    tab.setAttribute("aria-pressed", String(i === index));
  });
}

if (devicesRail && deviceItems.length && deviceTabs.length) {
  document.addEventListener("click", (event) => {
    const tab = event.target.closest(".device-tab");
    if (!tab) return;
    const index = Number(tab.dataset.device);
    const target = deviceItems[index];
    if (!target) return;
    markDevice(index);
    const pad = Number.parseFloat(getComputedStyle(devicesRail).scrollPaddingInlineStart) || 0;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    devicesRail.scrollTo({ left: Math.max(0, target.offsetLeft - pad), behavior: reduced ? "auto" : "smooth" });
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) markDevice(deviceItems.indexOf(entry.target));
        }
      },
      { root: devicesRail, threshold: 0.6 },
    );
    for (const item of deviceItems) observer.observe(item);
  }
}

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
    },
    { rootMargin: "-15% 0px -75% 0px" },
  );
  for (const li of steps) observer.observe(li);
}

const doneBlock = document.querySelector(".done");
if (doneBlock && "IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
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
  if (!ok) return;
  timers.set(
    button,
    setTimeout(() => {
      button.removeAttribute("data-copied");
      button.textContent = t("copy.label");
      tip.textContent = "";
    }, 2000),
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
