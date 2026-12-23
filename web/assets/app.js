// Garmin Health Widget website: i18n, widget views and theme, folding steps and copy button.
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
  showParameter();
  retry.removeAttribute("aria-busy");
});

// Not awaited: the rest of the page works while the texts load.
void start().then(showParameter);

// ---------- Gallery: its tanks fill the first time they come into view ----------

const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
const shelf = document.querySelector(".shelf");
if (!calm && "IntersectionObserver" in window && shelf.getBoundingClientRect().top > window.innerHeight) {
  shelf.classList.add("waiting");
  const seen = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      shelf.classList.remove("waiting");
      shelf.classList.add("filling");
      seen.disconnect();
    },
    { threshold: 0.3 },
  );
  seen.observe(shelf);
}

// ---------- Widgets: mockup theme preview (automatic, white or black) ----------

const devicesRail = document.querySelector(".devices");
const themeTabs = [...document.querySelectorAll(".theme-tab[data-theme]")];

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
    showParameter();
  });
}

// ---------- Widgets: the view, drawn at every size, and what to type for it ----------

const viewTabs = [...document.querySelectorAll(".view-tab")];

/** The words for the view and the theme chosen, as the script reads them; none if both are the default. */
function showParameter() {
  const chosen = document.querySelectorAll('.theme-tab[aria-pressed="true"][data-word]');
  const words = [...chosen].map((tab) => tab.dataset.word).sort((a, b) => a.includes("=") - b.includes("="));
  document.getElementById("view-empty").hidden = words.length > 0;
  document.getElementById("view-use").hidden = words.length === 0;
  document.getElementById("view-code").textContent = words.join(", ");
}

function showView(view) {
  for (const tab of viewTabs) tab.setAttribute("aria-pressed", String(tab.dataset.view === view));
  for (const el of document.querySelectorAll("[data-for]")) el.hidden = !el.dataset.for.split(" ").includes(view);
  // Whatever appears fills up, also when the gallery was on screen from the start.
  shelf.classList.remove("waiting");
  shelf.classList.add("filling");
  showParameter();
}

for (const tab of viewTabs) tab.addEventListener("click", () => showView(tab.dataset.view));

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
