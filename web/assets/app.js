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

  const run = () => {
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
  // On phones the figures start below the fold: wait until they are seen.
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
  // The step crossing the middle band of the screen is the one you are reading.
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) if (entry.isIntersecting) markStep(steps.indexOf(entry.target));
    },
    { rootMargin: "-45% 0px -50% 0px" },
  );
  for (const li of steps) observer.observe(li);
}

// ---------- Widgets: tabs for the sideways phone scroller ----------

const tabs = [...document.querySelectorAll(".device-tabs a")];
const scroller = document.querySelector(".devices");

function markTab(id) {
  for (const tab of tabs) {
    if (tab.hash === `#${id}`) tab.setAttribute("aria-current", "true");
    else tab.removeAttribute("aria-current");
  }
}

document.addEventListener("click", (event) => {
  const tab = event.target.closest(".device-tabs a");
  if (!tab) return;
  const device = document.querySelector(tab.hash);
  if (!device) return;
  // Scroll the row, not the page, and keep the URL as it is.
  event.preventDefault();
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  device.scrollIntoView({ inline: "start", block: "nearest", behavior: still ? "auto" : "smooth" });
  markTab(device.id);
});

if (scroller && tabs.length && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) if (entry.isIntersecting) markTab(entry.target.id);
    },
    { root: scroller, threshold: 0.6 },
  );
  for (const device of scroller.querySelectorAll(".device[id]")) observer.observe(device);
}

// ---------- Links to troubleshooting open it ----------

function openDetails(hash) {
  const target = hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
  if (target instanceof HTMLDetailsElement) target.open = true;
}

// A click on a link to the current hash fires no hashchange, so listen to both.
document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (link) openDetails(link.hash);
});
window.addEventListener("hashchange", () => openDetails(location.hash));
openDetails(location.hash);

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
  timers.set(
    button,
    setTimeout(
      () => {
        button.removeAttribute("data-copied");
        button.removeAttribute("data-failed");
        button.textContent = t("copy.label");
        tip.textContent = "";
      },
      ok ? 2000 : 8000,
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
    // Select the code so copying by hand is one tap away.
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
