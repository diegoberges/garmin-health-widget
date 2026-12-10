// @vitest-environment happy-dom
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const read = (path) => readFileSync(resolve(import.meta.dirname, "../web", path), "utf8");
const html = read("index.html");
const dicts = { es: JSON.parse(read("i18n/es.json")), en: JSON.parse(read("i18n/en.json")) };

/** Every key path that holds a string, e.g. "hero.title". */
function keys(obj, prefix = "") {
  return Object.entries(obj).flatMap(([k, v]) =>
    typeof v === "object" && v !== null ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
  );
}
const lookup = (dict, key) => key.split(".").reduce((o, k) => o?.[k], dict);

const listeners = [];

/** Loads the page into the test document and runs the site script against it. */
async function loadSite({ path = "/", saved = null, languages = ["es-ES"], i18nOk = true } = {}) {
  // A test may load the page twice: wrap the real addEventListener, not the previous spy.
  if (vi.isMockFunction(document.addEventListener)) document.addEventListener.mockRestore();
  window.happyDOM.setURL(`https://garmin-health-widget.vercel.app${path}`);
  // Without the stylesheet and script tags: the test runs the script itself and loads nothing over the network.
  const page = new DOMParser().parseFromString(
    html.replace(/<link rel="stylesheet"[^>]*>|<script[^>]*><\/script>/g, ""),
    "text/html",
  );
  document.documentElement.className = "";
  document.documentElement.lang = page.documentElement.lang;
  document.head.innerHTML = page.head.innerHTML;
  document.body.innerHTML = page.body.innerHTML;
  localStorage.clear();
  if (saved) localStorage.setItem("lang", saved);
  vi.spyOn(navigator, "languages", "get").mockReturnValue(languages);

  const fetchMock = vi.fn(async (url) => {
    const lang = url.match(/\/i18n\/(\w+)\.json$/)[1];
    return i18nOk ? new Response(JSON.stringify(dicts[lang])) : new Response("", { status: 500 });
  });
  vi.stubGlobal("fetch", fetchMock);

  const add = document.addEventListener.bind(document);
  vi.spyOn(document, "addEventListener").mockImplementation((type, fn, opts) => {
    listeners.push([type, fn, opts]);
    add(type, fn, opts);
  });

  vi.resetModules();
  await import("../web/assets/app.js");
  await vi.waitFor(() => expect(document.documentElement.classList.contains("i18n-ready")).toBe(true));
  // Spanish is shown before its file arrives: let the pending fetch settle too.
  await new Promise((done) => setTimeout(done));
  return { fetchMock };
}

afterEach(() => {
  for (const [type, fn, opts] of listeners.splice(0)) document.removeEventListener(type, fn, opts);
  vi.useRealTimers();
});

describe("translation files", () => {
  it("have the same keys in Spanish and English", () => {
    expect(keys(dicts.en).sort()).toEqual(keys(dicts.es).sort());
  });

  it("have no empty texts", () => {
    for (const dict of Object.values(dicts)) {
      for (const key of keys(dict)) expect(lookup(dict, key), key).not.toBe("");
    }
  });

  it("cover every key the page uses", () => {
    const used = [
      ...html.matchAll(/data-i18n(?:-html)?="([^"]+)"/g).map((m) => m[1]),
      ...html.matchAll(/data-i18n-attr="([^"]+)"/g).flatMap((m) => m[1].split(";").map((p) => p.split(":")[1].trim())),
    ];
    expect(used.length).toBeGreaterThan(50);
    for (const lang of ["es", "en"]) {
      for (const key of used) expect(typeof lookup(dicts[lang], key), `${lang}: ${key}`).toBe("string");
    }
  });
  it("match the Spanish texts written in the HTML, so the page has content without JavaScript", () => {
    const page = new DOMParser().parseFromString(html, "text/html");
    const squash = (text) => text.replace(/\s+/g, " ").trim();
    for (const el of page.querySelectorAll("[data-i18n]")) {
      expect(squash(el.textContent), el.dataset.i18n).toBe(squash(lookup(dicts.es, el.dataset.i18n)));
    }
    const wrapper = page.createElement("div");
    for (const el of page.querySelectorAll("[data-i18n-html]")) {
      wrapper.innerHTML = lookup(dicts.es, el.dataset.i18nHtml);
      expect(squash(el.innerHTML), el.dataset.i18nHtml).toBe(squash(wrapper.innerHTML));
    }
    for (const el of page.querySelectorAll("[data-i18n-attr]")) {
      for (const pair of el.dataset.i18nAttr.split(";")) {
        const [attr, key] = pair.split(":").map((part) => part.trim());
        expect(el.getAttribute(attr), key).toBe(lookup(dicts.es, key));
      }
    }
    expect(page.title).toBe(dicts.es.meta.title);
  });
});

describe("language", () => {
  it("shows the Spanish page at once and waits for the texts in English", async () => {
    const ready = () => document.documentElement.classList.contains("i18n-ready");
    let shownAtFetch;
    const open = async (path) => {
      const set = vi.spyOn(Response.prototype, "json").mockImplementationOnce(async function () {
        shownAtFetch = ready();
        return JSON.parse(await this.text());
      });
      await loadSite({ path });
      set.mockRestore();
      return shownAtFetch;
    };
    expect(await open("/es")).toBe(true);
    expect(await open("/en")).toBe(false);
  });

  it.each([
    ["the path", { path: "/en", saved: "es" }, "en"],
    ["the saved choice", { path: "/", saved: "en", languages: ["es-ES"] }, "en"],
    ["the browser languages", { path: "/", languages: ["fr-FR", "es-MX"] }, "es"],
    ["English as fallback", { path: "/", languages: ["fr-FR"] }, "en"],
  ])("comes from %s", async (_, options, lang) => {
    const { fetchMock } = await loadSite(options);
    expect(fetchMock).toHaveBeenCalledWith(`/i18n/${lang}.json`);
    expect(document.documentElement.lang).toBe(lang);
  });

  it("fills texts, HTML snippets, attributes and the title", async () => {
    await loadSite({ path: "/en" });
    expect(document.querySelector("h1").textContent).toBe(dicts.en.hero.title);
    expect(document.querySelector('[data-i18n-html="faq.a1"]').innerHTML).toBe(dicts.en.faq.a1);
    expect(document.querySelector("nav").getAttribute("aria-label")).toBe(dicts.en.nav.label);
    expect(document.querySelector('meta[name="description"]').getAttribute("content")).toBe(dicts.en.meta.description);
    expect(document.title).toBe(dicts.en.meta.title);
  });

  it("points the switch to the other language", async () => {
    await loadSite({ path: "/es" });
    const sw = document.querySelector(".lang-switch");
    expect(sw.getAttribute("href")).toBe("/en");
    expect(sw.textContent).toBe("EN");
    expect(sw.lang).toBe("en");
  });

  it("remembers the language chosen with the switch", async () => {
    await loadSite({ path: "/es" });
    document.querySelector(".lang-switch").click();
    expect(localStorage.getItem("lang")).toBe("en");
  });

  it("still shows the page, in the Spanish of the HTML, when the translations fail to load", async () => {
    await loadSite({ path: "/en", i18nOk: false });
    expect(document.querySelector("h1").textContent).toBe(dicts.es.hero.title);
  });
});

describe("widget mockups", () => {
  it.each(["es", "en"])(
    "show the same translated activity block in the medium and large widgets (%s)",
    async (lang) => {
      await loadSite({ path: `/${lang}` });
      const [medium, large] = [".widget.medium", ".widget.large"].map((widget) =>
        document.querySelector(`${widget} .medium-row`),
      );
      expect(large.innerHTML).toBe(medium.innerHTML);
      expect(large.textContent).toContain(dicts[lang].mock.intensity);
    },
  );
});

describe("hero figures", () => {
  let panels;
  let frames;
  const values = () => [...document.querySelectorAll(".ring-values dd")].map((dd) => dd.textContent);
  const frame = (ms) => {
    for (const callback of frames.splice(0)) callback(ms);
  };
  beforeEach(() => {
    panels = [];
    frames = [];
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback) {
          this.callback = callback;
        }
        observe(el) {
          if (el.matches(".ring-values")) panels.push(this.callback);
        }
        disconnect() {}
      },
    );
    vi.stubGlobal("requestAnimationFrame", (callback) => frames.push(callback));
    vi.spyOn(performance, "now").mockReturnValue(0);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it.each([
    ["es", ".", "7.643/10.000"],
    ["en", ",", "7,643/10,000"],
  ])("count up to their value once they are seen (%s)", async (lang, separator, steps) => {
    await loadSite({ path: `/${lang}` });
    expect(values()).toEqual([steps, "320/500 kcal", "27/71 min"]);
    panels[0]([{ isIntersecting: false }]);
    expect(frames).toHaveLength(0);

    panels[0]([{ isIntersecting: true }]);
    expect(values()).toEqual([`0/10${separator}000`, "0/500 kcal", "0/71 min"]);
    frame(820); // half way for the first figure: 1 - 0.5^4 of 7643
    expect(values()[0]).toBe(`7${separator}165/10${separator}000`);
    frame(5000);
    expect(values()).toEqual([steps, "320/500 kcal", "27/71 min"]);
    expect(document.querySelector(".count")).toBeNull();
    expect(frames).toHaveLength(0);
  });

  it("stay still with reduced motion", async () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    await loadSite({ path: "/es" });
    expect(values()).toEqual(["7.643/10.000", "320/500 kcal", "27/71 min"]);
    expect(panels).toHaveLength(0);
  });
});

describe("install steps", () => {
  let observed;
  beforeEach(() => {
    observed = null;
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback) {
          this.callback = callback;
        }
        observe(el) {
          if (!el.matches(".steps > li")) return;
          observed ??= { callback: this.callback, targets: [] };
          observed.targets.push(el);
        }
      },
    );
  });
  afterEach(() => vi.unstubAllGlobals());

  it("starts at step 1 and marks it as the current one", async () => {
    await loadSite();
    const steps = [...document.querySelectorAll(".steps > li")];
    expect(observed.targets).toEqual(steps);
    expect(document.querySelector(".steps").hasAttribute("data-tracking")).toBe(true);
    expect(steps[0].getAttribute("aria-current")).toBe("step");
    for (const el of document.querySelectorAll("[data-step-num]")) expect(el.textContent).toBe("1");
    expect(document.querySelector(".step-now [data-step-title]").textContent).toBe(dicts.es.install.s1.t);
  });

  it("follows the step crossing the middle of the screen", async () => {
    await loadSite({ path: "/en" });
    const steps = [...document.querySelectorAll(".steps > li")];
    observed.callback([
      { target: steps[1], isIntersecting: false },
      { target: steps[2], isIntersecting: true },
    ]);
    expect(steps.map((li) => li.className)).toEqual(["is-done", "is-done", "is-current", "", ""]);
    expect(steps[2].getAttribute("aria-current")).toBe("step");
    expect(steps[0].hasAttribute("aria-current")).toBe(false);
    for (const el of document.querySelectorAll("[data-step-num]")) expect(el.textContent).toBe("3");
    for (const el of document.querySelectorAll(".progress")) expect(el.style.getPropertyValue("--v")).toBe("60");
    expect(document.querySelector(".step-bar [data-step-title]").textContent).toBe(dicts.en.install.s3.t);
  });
});

describe("copy button", () => {
  let writeText;
  const button = () => document.querySelector('button[command="--copy"]');
  const tip = () => button().nextElementSibling;

  beforeEach(() => {
    writeText = vi.fn().mockResolvedValue(undefined);
    vi.spyOn(navigator, "clipboard", "get").mockReturnValue({ writeText });
  });

  it("copies the installer and confirms it, then resets", async () => {
    await loadSite({ path: "/es" });
    vi.useFakeTimers();
    button().click();
    await vi.waitFor(() => expect(button().hasAttribute("data-copied")).toBe(true));

    expect(writeText).toHaveBeenCalledWith(document.getElementById("installer").textContent.trim());
    expect(writeText.mock.calls[0][0]).toMatch(/^const url = "https:\/\/raw\.githubusercontent\.com/);
    expect(button().textContent).toBe(dicts.es.copy.done);
    await vi.advanceTimersByTimeAsync(16);
    expect(tip().textContent).toBe(dicts.es.copy.ok);

    await vi.advanceTimersByTimeAsync(2000);
    expect(button().hasAttribute("data-copied")).toBe(false);
    expect(button().textContent).toBe(dicts.es.copy.label);
    expect(tip().textContent).toBe("");
  });

  it("says so when the clipboard is not available and keeps guidance visible", async () => {
    writeText.mockRejectedValue(new Error("denied"));
    await loadSite({ path: "/en" });
    vi.useFakeTimers();
    const details = document.querySelector(".code-details");
    expect(details.hasAttribute("open")).toBe(false);
    button().click();
    await vi.waitFor(() => expect(button().hasAttribute("data-failed")).toBe(true));
    await vi.advanceTimersByTimeAsync(2500);
    expect(button().hasAttribute("data-failed")).toBe(true);
    expect(button().textContent).toBe(dicts.en.copy.label);
    expect(tip().textContent).toBe(dicts.en.copy.fail);
    expect(details.hasAttribute("open")).toBe(true);
  });

  it("changes the announcement when the same result repeats, so screen readers read it again", async () => {
    await loadSite({ path: "/en" });
    button().click();
    await vi.waitFor(() => expect(tip().textContent).toBe(dicts.en.copy.ok));
    button().click();
    await vi.waitFor(() => expect(tip().textContent).toBe(`${dicts.en.copy.ok}\u00A0`));
  });

  it("ignores clicks elsewhere, prevented clicks and empty targets", async () => {
    await loadSite();
    document.querySelector("h1").click();
    const prevented = new MouseEvent("click", { bubbles: true, cancelable: true });
    button().addEventListener("click", (e) => e.preventDefault(), { once: true });
    button().dispatchEvent(prevented);
    document.getElementById("installer").textContent = "  ";
    button().click();
    await Promise.resolve();
    expect(writeText).not.toHaveBeenCalled();
  });

  it("ignores a button whose target is missing", async () => {
    await loadSite();
    button().setAttribute("commandfor", "nope");
    button().click();
    await Promise.resolve();
    expect(writeText).not.toHaveBeenCalled();
  });

  it("uses Invoker Commands where the browser supports them", async () => {
    vi.stubGlobal("CommandEvent", class {});
    await loadSite({ path: "/en" });
    const fire = (command) => {
      const event = new Event("command");
      Object.assign(event, { command, source: button() });
      document.getElementById("installer").dispatchEvent(event);
    };
    fire("--other");
    fire("--copy");
    await vi.waitFor(() => expect(writeText).toHaveBeenCalledOnce());
  });
});

describe("device carousel switcher", () => {
  it("scrolls to the selected phone and updates aria-pressed on click and intersection", async () => {
    let deviceObserverCb;
    const RealIO = globalThis.IntersectionObserver;
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(cb, opts) {
          if (opts?.root?.classList?.contains("devices")) deviceObserverCb = cb;
        }
        observe() {}
        disconnect() {}
      },
    );
    try {
      await loadSite({ path: "/es" });
      const rail = document.querySelector(".devices");
      const scrollTo = vi.fn();
      rail.scrollTo = scrollTo;
      const tabs = [...document.querySelectorAll(".device-tab")];
      const items = [...document.querySelectorAll(".devices > .device")];

      tabs[1].click();
      expect(tabs.map((t) => t.getAttribute("aria-pressed"))).toEqual(["false", "true", "false"]);
      expect(scrollTo).toHaveBeenCalledWith({ left: 0, behavior: "smooth" });

      deviceObserverCb([{ target: items[2], isIntersecting: true }]);
      expect(tabs.map((t) => t.getAttribute("aria-pressed"))).toEqual(["false", "false", "true"]);

      tabs[0].dataset.device = "99";
      tabs[0].click();
      expect(scrollTo).toHaveBeenCalledTimes(1);
    } finally {
      vi.stubGlobal("IntersectionObserver", RealIO);
    }
  });
});

describe("widget mockup theme switcher", () => {
  it("switches data-widget-theme on .devices and updates aria-pressed", async () => {
    await loadSite({ path: "/es" });
    const rail = document.querySelector(".devices");
    const tabs = [...document.querySelectorAll(".theme-tab")];
    expect(tabs.map((t) => t.getAttribute("aria-pressed"))).toEqual(["true", "false"]);

    tabs[1].click();
    expect(rail.dataset.widgetTheme).toBe("white");
    expect(tabs.map((t) => t.getAttribute("aria-pressed"))).toEqual(["false", "true"]);

    tabs[0].click();
    expect(rail.dataset.widgetTheme).toBe("black");
    expect(tabs.map((t) => t.getAttribute("aria-pressed"))).toEqual(["true", "false"]);
  });
});

describe("install external links", () => {
  it("open in a new tab with noopener and an accessible hint in both languages", async () => {
    for (const path of ["/es", "/en"]) {
      await loadSite({ path });
      const links = [...document.querySelectorAll('#install a[href^="https://"]')];
      expect(links.length).toBeGreaterThanOrEqual(3);
      for (const link of links) {
        expect(link.getAttribute("target")).toBe("_blank");
        expect(link.getAttribute("rel")).toBe("noopener noreferrer");
        expect(link.querySelector(".sr-only")?.textContent.trim()).toBeTruthy();
      }
    }
  });
});

describe("done closing rings", () => {
  it("triggers the one-shot closing animation once when entering the viewport", async () => {
    let doneCb;
    const RealIO = globalThis.IntersectionObserver;
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(cb, opts) {
          if (opts?.threshold === 0.2) doneCb = cb;
        }
        observe() {}
        disconnect() {}
      },
    );
    try {
      await loadSite({ path: "/es" });
      const done = document.querySelector(".done");
      expect(done.classList.contains("is-drawn")).toBe(false);
      doneCb([{ isIntersecting: false }]);
      expect(done.classList.contains("is-drawn")).toBe(false);
      doneCb([{ isIntersecting: true }]);
      expect(done.classList.contains("is-drawn")).toBe(true);
    } finally {
      vi.stubGlobal("IntersectionObserver", RealIO);
    }
  });
});
