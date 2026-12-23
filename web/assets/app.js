// Garmin Health Widget website: i18n, the day in the hero, mockup theme, folding steps and copy button.
// One HTML, one script, texts in /i18n/<lang>.json.
const LANGS = ["es", "en"];
// Until a file loads, or if none does, the page is the Spanish of the HTML: the copy button needs its texts too.
let dict = {
  copy: {
    label: "Copiar instalador",
    ok: "Copiado",
    fail: "No se pudo copiar. Mantén pulsado el código seleccionado y elige Copiar",
    done: "Copiado",
  },
};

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

const notice = document.getElementById("lang-notice");
const retry = document.getElementById("lang-retry");

/** Loads the visitor's language; if English fails, the page stays in Spanish and says so, with a way to retry. */
function start() {
  const lang = pickLang();
  return load(lang).then(
    () => {
      notice.hidden = true;
    },
    () => {
      document.documentElement.classList.add("i18n-ready");
      notice.hidden = lang === "es";
    },
  );
}

retry.addEventListener("click", async () => {
  if (retry.getAttribute("aria-busy") === "true") return;
  retry.setAttribute("aria-busy", "true");
  await start();
  // The hero's figures are written by the script: say them in the language that has just arrived.
  drawDay(Number(range.value));
  retry.removeAttribute("aria-busy");
});

// ---------- Hero: the example day, moved by the slider ----------

const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
const day = document.getElementById("day");
const range = document.getElementById("day-range");
const GOALS = { steps: 10000, kcal: 500, min: 71 };
// Minutes since midnight and what the watch had counted by then. 18:32 is the time in every other mockup.
const DAY = [
  { at: 362, steps: 0, kcal: 0, min: 0 },
  { at: 480, steps: 1100, kcal: 35, min: 0 },
  { at: 570, steps: 2300, kcal: 80, min: 0 },
  { at: 780, steps: 4200, kcal: 150, min: 6 },
  { at: 870, steps: 5200, kcal: 205, min: 12 },
  { at: 1112, steps: 7643, kcal: 320, min: 27 },
  { at: 1170, steps: 8600, kcal: 390, min: 48 },
  { at: 1232, steps: 10050, kcal: 505, min: 72 },
  { at: 1382, steps: 11208, kcal: 540, min: 76 },
];

/** What the day had reached at a minute, between the two points around it. */
function dayAt(at) {
  const i = Math.max(
    1,
    DAY.findIndex((p) => p.at >= at),
  );
  const [from, to] = [DAY[i - 1], DAY[i]];
  const share = (at - from.at) / (to.at - from.at);
  const value = (key) => Math.floor(from[key] + (to[key] - from[key]) * share);
  return { steps: value("steps"), kcal: value("kcal"), min: value("min") };
}

function clock(at) {
  const minutes = Math.round(at);
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, document.documentElement.lang === "es" ? "." : ",");
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]);

/** Draws the hero widget at a time of the day, as the script would. */
function drawDay(at) {
  const values = dayAt(at);
  const time = clock(at);
  for (const [key, goal] of Object.entries(GOALS)) {
    const tank = day.querySelector(`[data-day="${key}"]`);
    const share = Math.floor((values[key] / goal) * 100);
    tank.style.setProperty("--level", `${Math.min(100, (values[key] / goal) * 100)}%`);
    tank.classList.toggle("met", values[key] >= goal);
    tank.querySelector(".big").textContent = fmt(values[key]);
    tank.querySelector(".sub").textContent = fill(range.dataset.pct, { n: share, goal: fmt(goal) });
  }
  day.querySelector(".w-time").textContent = time;
  day.querySelector(".day-clock").textContent = time;
  range.style.setProperty("--at", (at - DAY[0].at) / (DAY.at(-1).at - DAY[0].at));
  const spoken = { time, steps: fmt(values.steps), kcal: values.kcal, min: values.min };
  range.setAttribute("aria-valuetext", fill(range.dataset.text, spoken));
}

let playing = 0;

/** The page opens on the day going by, from the morning to now; touching the slider takes over. */
function playDay() {
  const now = Number(range.value);
  if (calm) {
    drawDay(now);
    return;
  }
  const length = 2200;
  let began;
  const step = (stamp) => {
    began ??= stamp;
    const t = Math.min(1, (stamp - began) / length);
    const at = DAY[0].at + (now - DAY[0].at) * (1 - (1 - t) ** 3);
    range.value = String(at);
    drawDay(at);
    playing = t < 1 ? requestAnimationFrame(step) : 0;
  };
  playing = requestAnimationFrame(step);
}

for (const type of ["pointerdown", "keydown"]) range.addEventListener(type, () => cancelAnimationFrame(playing));
range.addEventListener("input", () => {
  cancelAnimationFrame(playing);
  drawDay(Number(range.value));
});
day.querySelector(".day-time").hidden = false;

// Not awaited: the rest of the page works while the texts load. The day starts once the page shows: at once in
// Spanish, already in the HTML, and with the texts in English.
const loading = start();
if (document.documentElement.classList.contains("i18n-ready")) playDay();
else void loading.then(playDay);

// ---------- Gallery: its tanks fill the first time they come into view ----------

const shelf = document.querySelector(".shelf");
if (shelf && !calm && "IntersectionObserver" in window && shelf.getBoundingClientRect().top > window.innerHeight) {
  shelf.classList.add("waiting");
  const seen = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      shelf.classList.replace("waiting", "filling");
      seen.disconnect();
    },
    { threshold: 0.3 },
  );
  seen.observe(shelf);
}

// ---------- Widgets: mockup theme preview (automatic, white or black) ----------

const devicesRail = document.querySelector(".devices");
const themeTabs = [...document.querySelectorAll(".theme-tab")];

if (devicesRail && themeTabs.length) {
  // Automatic (the default, as in the script without tema=) draws this device's light or dark mode and follows it;
  // White or Black fix the theme until Automatic is chosen again.
  const darkMode = window.matchMedia?.("(prefers-color-scheme: dark)");
  let mode = "auto";
  const render = () => {
    devicesRail.dataset.widgetTheme = mode === "auto" ? (darkMode?.matches ? "black" : "white") : mode;
    for (const btn of themeTabs) btn.setAttribute("aria-pressed", String(btn.dataset.theme === mode));
  };
  render();
  darkMode?.addEventListener?.("change", render);

  document.addEventListener("click", (event) => {
    const theme = event.target.closest(".theme-tab")?.dataset.theme;
    if (!theme) return;
    mode = theme;
    render();
  });
}

// ---------- Folded parts: one step open at a time, and links open what they point to ----------

const steps = [...document.querySelectorAll(".step")];

/** Opens a step and folds the others: browsers without exclusive <details> (iOS 16) need it done by hand. */
function openStep(step) {
  for (const other of steps) other.open = other === step;
}

function openDetails(hash) {
  const target = hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
  if (!target) return;
  const step = target.closest(".step");
  if (step) openStep(step);
  if (target instanceof HTMLDetailsElement) target.open = true;
}
openDetails(location.hash);
window.addEventListener("hashchange", () => openDetails(location.hash));
// A click on a link to the hash already in the address bar fires no hashchange: open it before the browser scrolls.
document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (link) openDetails(link.hash);
});

for (const step of steps) {
  const summary = step.querySelector("summary");
  summary.addEventListener("click", (event) => {
    event.preventDefault();
    const before = summary.getBoundingClientRect().top;
    if (step.open) step.open = false;
    else {
      openStep(step);
      // In the address, so coming back from Scriptable to a reloaded page opens the same step.
      history.replaceState(null, "", `#${step.id}`);
    }
    // Folding a step above moves the page: keep the tapped title under the finger.
    window.scrollBy({ top: summary.getBoundingClientRect().top - before, behavior: "instant" });
  });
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
