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
  // Stop the day still playing in the hero, so no frame of it runs in the next test.
  document.getElementById("day-range")?.dispatchEvent(new Event("pointerdown"));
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
    const page = new DOMParser().parseFromString(html.replace(/<link rel="stylesheet"[^>]*>/g, ""), "text/html");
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
    expect(document.querySelector("h1").innerHTML).toBe(dicts.en.hero.title);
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
    expect(sw.getAttribute("aria-label")).toBe("English");
  });

  it("remembers the language chosen with the switch", async () => {
    await loadSite({ path: "/es" });
    document.querySelector(".lang-switch").click();
    expect(localStorage.getItem("lang")).toBe("en");
  });

  it("still shows the page, in the Spanish of the HTML, when the translations fail to load", async () => {
    await loadSite({ path: "/en", i18nOk: false });
    expect(document.querySelector("h1").innerHTML).toBe(dicts.es.hero.title);
  });

  it("says in both languages that English did not load, and retries from there", async () => {
    const { fetchMock } = await loadSite({ path: "/en", i18nOk: false });
    const notice = document.getElementById("lang-notice");
    const retry = document.getElementById("lang-retry");
    expect(notice.hidden).toBe(false);
    expect(notice.closest('[role="alert"]')).not.toBeNull();
    expect(notice.textContent).toContain("couldn't load");
    expect(notice.textContent).toContain("No se ha podido cargar");

    // A second tap while it loads asks for nothing more; a new failure leaves the notice and the button ready.
    retry.click();
    retry.click();
    await vi.waitFor(() => expect(retry.hasAttribute("aria-busy")).toBe(false));
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(notice.hidden).toBe(false);

    fetchMock.mockResolvedValue(new Response(JSON.stringify(dicts.en)));
    retry.click();
    await vi.waitFor(() => expect(notice.hidden).toBe(true));
    expect(document.querySelector("h1").innerHTML).toBe(dicts.en.hero.title);
    expect(document.documentElement.lang).toBe("en");
  });

  it("shows no notice when the page loads, or when it is the Spanish file that fails", async () => {
    await loadSite({ path: "/en" });
    expect(document.getElementById("lang-notice").hidden).toBe(true);
    await loadSite({ path: "/es", i18nOk: false });
    expect(document.getElementById("lang-notice").hidden).toBe(true);
  });
});

describe("widget mockups", () => {
  it.each(["es", "en"])("name every mockup and its parameter in the chosen language (%s)", async (lang) => {
    await loadSite({ path: `/${lang}` });
    // Each drawing is hidden from screen readers and described by the text just before it.
    const mockups = [...document.querySelectorAll('#widgets .w-card .sr-only + [aria-hidden="true"]')];
    expect(mockups).toHaveLength(6);
    for (const el of mockups) {
      const name = el.previousElementSibling;
      expect(name.className).toBe("sr-only");
      expect(name.textContent).toBe(lookup(dicts[lang], name.dataset.i18n));
    }
    const captions = [...document.querySelectorAll("#widgets figcaption code")].map((c) => c.textContent);
    expect(captions).toContain(lang === "es" ? "salud" : "health");
  });

  it("let keyboard and screen-reader users reach the row you swipe on phones, named by the section", () => {
    document.documentElement.innerHTML = html;
    const row = document.querySelector('#widgets .shelf[role="region"]');
    expect(row.getAttribute("tabindex")).toBe("0");
    expect(document.getElementById(row.getAttribute("aria-labelledby")).closest("#widgets")).not.toBeNull();
  });

  it("use colour only for status: no metric colours are left in the page", () => {
    expect(html).not.toMatch(/data-c="(steps|kcal|int)"/);
    expect(read("assets/site.css")).not.toMatch(/--(steps|kcal|int):/);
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

  it("speaks the Spanish of the page, never raw keys, when the translations did not load", async () => {
    await loadSite({ path: "/en", i18nOk: false });
    vi.useFakeTimers();
    button().click();
    await vi.waitFor(() => expect(button().hasAttribute("data-copied")).toBe(true));
    expect(button().textContent).toBe(dicts.es.copy.done);
    await vi.advanceTimersByTimeAsync(16);
    expect(tip().textContent).toBe(dicts.es.copy.ok);
    await vi.advanceTimersByTimeAsync(2000);
    expect(button().textContent).toBe(dicts.es.copy.label);

    writeText.mockRejectedValue(new Error("denied"));
    button().click();
    await vi.waitFor(() => expect(button().hasAttribute("data-failed")).toBe(true));
    await vi.advanceTimersByTimeAsync(16);
    expect(tip().textContent).toBe(dicts.es.copy.fail);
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
    // The code is left selected, so copying by hand is one long-press away.
    expect(getSelection().toString().trim()).toBe(document.getElementById("installer").textContent.trim());
    await vi.advanceTimersByTimeAsync(8000);
    expect(button().hasAttribute("data-failed")).toBe(false);
    expect(tip().textContent).toBe("");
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

describe("links to a collapsed section", () => {
  const params = () => document.getElementById("params");

  it("opens #params automatically when linked directly", async () => {
    await loadSite({ path: "/es#params" });
    expect(params().hasAttribute("open")).toBe(true);
  });

  it("opens it again from the link after it was closed, even with #params already in the address", async () => {
    await loadSite({ path: "/es#params" });
    params().open = false;
    document.querySelector('#widgets a[href="#params"]').click();
    expect(params().open).toBe(true);
  });

  it("opens it when the address changes to #params and leaves other targets alone", async () => {
    await loadSite({ path: "/es" });
    document.querySelector('a[href="#trouble-empty"]').click();
    expect(params().open).toBe(false);
    window.happyDOM.setURL("https://garmin-health-widget.vercel.app/es#params");
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    expect(params().open).toBe(true);
  });

  it("keeps troubleshooting and the questions together in the help section, each one folded", async () => {
    await loadSite({ path: "/es#trouble" });
    const help = document.getElementById("help");
    expect(document.getElementById("trouble").closest("#help")).toBe(help);
    expect(document.getElementById("faq").closest("#help")).toBe(help);
    expect(document.querySelectorAll("#trouble details")).toHaveLength(10);
    expect(document.querySelectorAll("#faq details")).toHaveLength(6);
    expect(help.querySelector("details[open]")).toBeNull();
    expect(document.querySelector(".nav-help").getAttribute("href")).toBe("#help");
  });

  it("unfolds the problem a step links to", async () => {
    await loadSite({ path: "/es" });
    document.querySelector('#install a[href="#trouble-signin"]').click();
    expect(document.getElementById("trouble-signin").open).toBe(true);
  });
});

describe("the day in the hero", () => {
  const range = () => document.getElementById("day-range");
  const tank = (key) => document.querySelector(`[data-day="${key}"]`);
  const text = (key, part) => tank(key).querySelector(part).textContent;
  const move = (minutes) => {
    range().value = String(minutes);
    range().dispatchEvent(new Event("input", { bubbles: true }));
  };
  const calm = () => vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true, addEventListener: () => {} });

  it("fills the tanks up to the time chosen, and turns them green once the goal is met", async () => {
    await loadSite({ path: "/es" });
    expect(document.querySelector(".day-time").hidden).toBe(false);
    move(362);
    expect(text("steps", ".big")).toBe("0");
    expect(tank("steps").style.getPropertyValue("--level")).toBe("0%");
    move(1382);
    expect(text("steps", ".big")).toBe("11.208");
    expect(tank("steps").style.getPropertyValue("--level")).toBe("100%");
    for (const key of ["steps", "kcal", "min"]) expect(tank(key).classList.contains("met")).toBe(true);
    expect(document.querySelector(".day-clock").textContent).toBe("23:02");
    move(1112);
    for (const key of ["steps", "kcal", "min"]) expect(tank(key).classList.contains("met")).toBe(false);
  });

  it("says the time and the figures to screen readers, in the page's language", async () => {
    await loadSite({ path: "/en" });
    move(1112);
    expect(range().getAttribute("aria-valuetext")).toBe(
      "18:32: 7,643 steps, 320 active calories and 27 intensity minutes",
    );
    expect(text("steps", ".sub")).toBe("76% of 10,000");
  });

  it("draws, without moving, the same figures the HTML carries when motion is reduced", async () => {
    const media = calm();
    try {
      const page = new DOMParser().parseFromString(html.replace(/<link rel="stylesheet"[^>]*>/g, ""), "text/html");
      await loadSite({ path: "/es" });
      expect(range().value).toBe("1112");
      for (const key of ["steps", "kcal", "min"]) {
        for (const part of [".big", ".sub"]) {
          expect(text(key, part)).toBe(page.querySelector(`[data-day="${key}"] ${part}`).textContent);
        }
      }
    } finally {
      media.mockRestore();
    }
  });

  it("plays from the morning to 18:32 when the page opens, and stops where the visitor takes over", async () => {
    const frames = [];
    const raf = vi.spyOn(globalThis, "requestAnimationFrame").mockImplementation((fn) => frames.push(fn));
    const cancel = vi.spyOn(globalThis, "cancelAnimationFrame").mockImplementation(() => {});
    try {
      await loadSite({ path: "/es" });
      frames.shift()(0);
      expect(document.querySelector(".day-clock").textContent).toBe("06:02");
      frames.shift()(1100);
      expect(Number(range().value)).toBeGreaterThan(362);
      range().dispatchEvent(new Event("pointerdown"));
      expect(cancel).toHaveBeenCalled();
      frames.shift()(2200);
      expect(document.querySelector(".day-clock").textContent).toBe("18:32");
      expect(frames).toHaveLength(0);
    } finally {
      raf.mockRestore();
      cancel.mockRestore();
    }
  });
});

describe("the gallery's entrance", () => {
  it("waits below the fold and fills once, the first time it is seen", async () => {
    let seen;
    const disconnect = vi.fn();
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(fn) {
          seen = fn;
        }
        observe() {}
        disconnect = disconnect;
      },
    );
    const box = vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ top: 5000 });
    try {
      await loadSite({ path: "/es" });
      const shelf = document.querySelector(".shelf");
      expect(shelf.className).toBe("shelf waiting");
      seen([{ isIntersecting: false }]);
      expect(shelf.className).toBe("shelf waiting");
      seen([{ isIntersecting: true }]);
      expect(shelf.className).toBe("shelf filling");
      expect(disconnect).toHaveBeenCalledOnce();
    } finally {
      box.mockRestore();
      vi.unstubAllGlobals();
    }
  });
});

describe("widget mockup theme switcher", () => {
  it("starts on Automatic, drawn white on a light device, and switches every mockup to black or white", async () => {
    await loadSite({ path: "/es" });
    const rail = document.querySelector(".devices");
    const tabs = [...document.querySelectorAll(".theme-tab")];
    const pressed = () => tabs.map((t) => t.getAttribute("aria-pressed"));
    expect(tabs.map((t) => t.dataset.theme)).toEqual(["auto", "white", "black"]);
    expect(rail.dataset.widgetTheme).toBe("white");
    expect(pressed()).toEqual(["true", "false", "false"]);
    // The group is named by the visible label.
    const group = document.querySelector(".theme-nav");
    expect(document.getElementById(group.getAttribute("aria-labelledby")).textContent).toBe("Tema");
    // The rail holds every mockup on the page, the hero's included.
    expect(rail.querySelector("#day .widget")).not.toBeNull();

    tabs[2].click();
    expect(rail.dataset.widgetTheme).toBe("black");
    expect(pressed()).toEqual(["false", "false", "true"]);

    tabs[1].click();
    expect(rail.dataset.widgetTheme).toBe("white");
    expect(pressed()).toEqual(["false", "true", "false"]);
  });

  it("follows a dark device on Automatic, holds a chosen theme, and follows again when Automatic is chosen", async () => {
    let onChange;
    const scheme = { matches: true, addEventListener: (_type, fn) => (onChange = fn) };
    const media = vi.spyOn(window, "matchMedia").mockReturnValue(scheme);
    try {
      await loadSite({ path: "/es" });
      const rail = document.querySelector(".devices");
      const tab = (theme) => document.querySelector(`.theme-tab[data-theme="${theme}"]`);
      expect(rail.dataset.widgetTheme).toBe("black");
      scheme.matches = false;
      onChange();
      expect(rail.dataset.widgetTheme).toBe("white");

      tab("black").click();
      onChange();
      expect(rail.dataset.widgetTheme).toBe("black");

      tab("auto").click();
      expect(rail.dataset.widgetTheme).toBe("white");
      expect(tab("auto").getAttribute("aria-pressed")).toBe("true");
      scheme.matches = true;
      onChange();
      expect(rail.dataset.widgetTheme).toBe("black");
    } finally {
      media.mockRestore();
    }
  });
});

describe("install external links", () => {
  it("open in a new tab with noopener and an accessible hint in both languages", async () => {
    for (const path of ["/es", "/en"]) {
      await loadSite({ path });
      const links = [...document.querySelectorAll(':is(#install, #help) a[href^="https://"]')];
      expect(links.length).toBeGreaterThanOrEqual(3);
      for (const link of links) {
        expect(link.getAttribute("target")).toBe("_blank");
        expect(link.getAttribute("rel")).toBe("noopener noreferrer");
        expect(link.querySelector(".sr-only")?.textContent.trim()).toBeTruthy();
      }
    }
  });
});

describe("checking the key in step 4", () => {
  const script = readFileSync(resolve(import.meta.dirname, "../scriptable/Garmin Health.js"), "utf8");
  /** The script's text for a key of T, in the language block that starts with `lang: {`. */
  const scriptText = (lang, key) => {
    const block = script.slice(script.indexOf(`${lang}: {`));
    return block.match(new RegExp(`\\b${key}:\\s*"([^"]+)"`))[1];
  };

  it("draws the menu with the labels the script really shows, in both languages", () => {
    const labels = {
      mMedium: "pMedium",
      mSmall: "pSmall",
      mChange: "changeKey",
      mUpdate: "checkUpdate",
      mClose: "close",
    };
    for (const lang of ["es", "en"]) {
      for (const [web, t] of Object.entries(labels)) expect(dicts[lang].install.s4[web]).toBe(scriptText(lang, t));
      expect(dicts[lang].install.s4.a4).toContain(scriptText(lang, "pMedium"));
      // A watch that hasn't synced yet is a working key too
      expect(dicts[lang].install.s4.a4).toContain(scriptText(lang, "noSync"));
      expect(dicts[lang].install.s4.fail).toContain(scriptText(lang, "keyRejectedShort"));
      expect(dicts[lang].install.s4.next).toContain('href="#step-5"');
    }
  });

  it("draws the key prompt with the script's title, message and buttons, in both languages", () => {
    for (const lang of ["es", "en"]) {
      const s4 = dicts[lang].install.s4;
      expect(s4.mKeyTitle).toBe(scriptText(lang, "keyTitle"));
      expect(s4.mKeyMsg).toBe(scriptText(lang, "keyMessage").replace("\\n", " "));
      expect(s4.mSave).toBe(scriptText(lang, "save"));
      expect(s4.mCancel).toBe(scriptText(lang, "cancel"));
      expect(s4.mSaved).toBe(scriptText(lang, "keySaved"));
      const saved = script.split(`${lang}: {`)[1].match(/keySavedMessage: \(tail\) =>\s*`([^`]+)`/)[1];
      expect(s4.mSavedMsg).toBe(saved.replace(/\$\{tail\}/, "7Q2f"));
    }
  });

  it("links each fix to the step that sorts it out and names the script's own warning", () => {
    const fixes = {
      r0: ["#step-5"],
      r1: ["#step-3", "#step-4"],
      r5: ["#step-4"],
      r6: ["#step-2"],
      r8: ["#step-4"],
      r9: ["#step-2"],
    };
    for (const lang of ["es", "en"]) {
      for (const [row, hrefs] of Object.entries(fixes)) {
        const links = [...dicts[lang].trouble[row].matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
        expect(links).toEqual(hrefs);
      }
      expect(dicts[lang].trouble.r1s).toContain(scriptText(lang, "keyRejectedShort"));
    }
  });

  it("tells a key rejected right after pasting from an expired one, with a way back to step 3", () => {
    for (const lang of ["es", "en"]) {
      expect(dicts[lang].install.s4.fail).toContain(scriptText(lang, "changeKey"));
      expect(dicts[lang].install.s4.fail).toContain('href="#step-3"');
    }
  });

  it("says what happens when the key expires and how to remove everything", () => {
    for (const lang of ["es", "en"]) {
      expect(dicts[lang].faq.a2).toContain(scriptText(lang, "changeKey"));
      expect(dicts[lang].faq.a6).toContain("personalApiToken");
    }
  });
});

describe("install steps layout", () => {
  it("gives Scriptable users a short path whose links all land on a step", async () => {
    await loadSite({ path: "/es" });
    const links = [...document.querySelectorAll('[data-i18n-html="install.quick"] a')];
    expect(links.map((a) => a.getAttribute("href"))).toEqual(["#step-2"]);
    for (const a of links) expect(document.querySelector(a.getAttribute("href"))).not.toBeNull();
  });

  const open = () => [...document.querySelectorAll(".step[open]")].map((s) => s.id);

  it("starts on step 1 and opens one step at a time, leaving it in the address", async () => {
    await loadSite({ path: "/es" });
    expect(open()).toEqual(["step-1"]);
    document.querySelector("#step-3 > summary").click();
    expect(open()).toEqual(["step-3"]);
    expect(location.hash).toBe("#step-3");
    document.querySelector("#step-3 > summary").click();
    expect(open()).toEqual([]);
  });

  it("keeps the tapped title in place when a step above folds", async () => {
    await loadSite({ path: "/es" });
    const summary = document.querySelector("#step-3 > summary");
    vi.spyOn(summary, "getBoundingClientRect").mockReturnValueOnce({ top: 600 }).mockReturnValueOnce({ top: 250 });
    const scroll = vi.spyOn(window, "scrollBy").mockImplementation(() => {});
    summary.click();
    expect(scroll).toHaveBeenCalledWith({ top: -350, behavior: "instant" });
    scroll.mockRestore();
  });

  it("opens the step an address or a link points to, and the step around the widget options", async () => {
    await loadSite({ path: "/es#step-4" });
    expect(open()).toEqual(["step-4"]);
    document.querySelector('[data-i18n-html="install.quick"] a').click();
    expect(open()).toEqual(["step-2"]);
    document.querySelector('#widgets a[href="#params"]').click();
    expect(open()).toEqual(["step-5"]);
  });

  it("puts the theme switch above the gallery and the colour key under it, in reading order", () => {
    const page = new DOMParser().parseFromString(html.replace(/<link rel="stylesheet"[^>]*>/g, ""), "text/html");
    const order = [...page.querySelector("#widgets .wrap").children].map((el) => el.className);
    expect(order).toEqual(["gallery-head", "shelf", "legend"]);
    expect(page.querySelector(".gallery-head .theme")).not.toBeNull();
  });

  it("numbers copying the installer and choosing the script, with the two screens nested as ways to add it", () => {
    const page = new DOMParser().parseFromString(html.replace(/<link rel="stylesheet"[^>]*>/g, ""), "text/html");
    const [copy, rest] = page.querySelectorAll("#step-2 .substeps");
    expect(copy.querySelector("[data-i18n-html]").dataset.i18nHtml).toBe("install.s2.d");
    expect(rest.getAttribute("start")).toBe("2");
    expect(copy.nextElementSibling.classList.contains("code")).toBe(true);
    const items = page.querySelectorAll("#step-5 .substeps > li");
    expect(items).toHaveLength(2);
    expect(items[0].querySelectorAll("ul > li")).toHaveLength(2);
    expect(items[1].dataset.i18nHtml).toBe("install.s5.pick");
  });
});

describe("key ending and the end of the install", () => {
  it("asks to note how the key ends where it is copied, and draws that ending in both alerts", () => {
    for (const lang of ["es", "en"]) {
      expect(dicts[lang].install.s3.a3).toContain(lang === "es" ? "4 últimos caracteres" : "last 4 characters");
      expect(dicts[lang].install.s3.a3).toContain("7Q2f");
    }
    const page = new DOMParser().parseFromString(html.replace(/<link rel="stylesheet"[^>]*>/g, ""), "text/html");
    expect(page.querySelector("#step-3 .mock-key .mock-tail").textContent).toBe("7Q2f");
    expect(dicts.es.install.s4.mSavedMsg).toContain("…7Q2f");
  });

  it("says how to move a key created on a computer to the iPhone, wherever it suggests the computer", () => {
    const page = new DOMParser().parseFromString(html.replace(/<link rel="stylesheet"[^>]*>/g, ""), "text/html");
    expect(page.querySelector('#step-3 .substeps > li .desk-only[data-i18n="install.s3.desk"]')).not.toBeNull();
    for (const lang of ["es", "en"]) {
      for (const text of [dicts[lang].install.handoffD, dicts[lang].install.s3.desk, dicts[lang].trouble.r7]) {
        expect(text).toContain("AirDrop");
      }
    }
  });

  it("puts the way round a link that opens the Garmin app under the substep it rescues", () => {
    const page = new DOMParser().parseFromString(html.replace(/<link rel="stylesheet"[^>]*>/g, ""), "text/html");
    const first = page.querySelector("#step-3 .substeps > li");
    expect(first.querySelector('[data-i18n-html="install.s3.account"]')).not.toBeNull();
  });

  it("splits step 4 into numbered substeps, ending with the preview, and numbers each alert like its substep", () => {
    const page = new DOMParser().parseFromString(html.replace(/<link rel="stylesheet"[^>]*>/g, ""), "text/html");
    const items = [...page.querySelectorAll("#step-4 .substeps > li")].map((li) => li.dataset.i18nHtml);
    expect(items).toEqual(["install.s4.a1", "install.s4.a2", "install.s4.a3", "install.s4.a4"]);
    const numbers = [...page.querySelectorAll("#step-4 .mock-stack .mock-step")].map((n) => n.textContent);
    expect(numbers).toEqual(["2", "3", "4"]);
  });

  it("says what it takes under the hero button, and sends other sign-in trouble to the help", () => {
    const page = new DOMParser().parseFromString(html.replace(/<link rel="stylesheet"[^>]*>/g, ""), "text/html");
    expect(page.querySelector('.cta [data-i18n="hero.needs"]')).not.toBeNull();
    for (const lang of ["es", "en"]) {
      expect(dicts[lang].hero.needs).toContain("Scriptable");
      expect(dicts[lang].install.s3.account).toContain('href="#trouble-signin"');
    }
  });

  it("shows the finished Home Screen after Done, and its link unfolds the widget options", async () => {
    await loadSite({ path: "/es" });
    const done = document.querySelector('[data-i18n-html="install.s5.done"]');
    expect(done.nextElementSibling.classList.contains("mock-home")).toBe(true);
    const params = document.getElementById("params");
    expect(params.open).toBe(false);
    location.hash = "#params";
    window.dispatchEvent(new Event("hashchange"));
    expect(params.open).toBe(true);
  });
});

describe("getting the widget onto the iPhone", () => {
  it("makes the App Store mockup the App Store link, with its own name", () => {
    const page = new DOMParser().parseFromString(html.replace(/<link rel="stylesheet"[^>]*>/g, ""), "text/html");
    const store = page.querySelector("#step-1 a.mock-store");
    expect(store.getAttribute("href")).toContain("apps.apple.com/app/scriptable");
    expect(store.querySelector(".sr-only").textContent.trim()).toBe(dicts.es.install.s1.mLink);
    expect(store.querySelector(".mock-app").getAttribute("aria-hidden")).toBe("true");
  });

  it("offers one QR, in the install head, and warns computers before copying the installer", () => {
    const page = new DOMParser().parseFromString(html.replace(/<link rel="stylesheet"[^>]*>/g, ""), "text/html");
    expect(page.querySelectorAll("img.handoff-qr")).toHaveLength(1);
    expect(page.querySelector("#install .install-head .handoff img.handoff-qr")).not.toBeNull();
    expect(page.querySelector('#step-2 .substeps > li .desk-only[data-i18n="install.s2.desk"]')).not.toBeNull();
  });
});

describe("parameter words", () => {
  it("are translated in the step 5 mockup and split one word per chip in the table", async () => {
    await loadSite({ path: "/en" });
    expect(document.querySelector('[data-i18n="install.s5.mParam"]').textContent).toBe("optional");
    const words = [...document.querySelectorAll('[data-i18n-html="install.s5.pOneCode"] code')].map(
      (c) => c.textContent,
    );
    expect(words).toEqual(["resting", "hrv", "sleep", "battery", "resp", "spo2", "stress"]);
  });
});

describe("troubleshooting", () => {
  it("covers a widget added without choosing the script, in both languages", () => {
    for (const dict of Object.values(dicts)) {
      expect(dict.trouble.r0s).toBeTruthy();
      expect(dict.trouble.r0).toContain("Garmin Health");
    }
    expect(html).toContain('data-i18n-html="trouble.r0s"');
  });

  it("is reached at the exact row from each step, in both languages", async () => {
    const rows = { "trouble-installer": "trouble.r6", "trouble-signin": "trouble.r7", "trouble-empty": "trouble.r0" };
    for (const path of ["/es", "/en"]) {
      await loadSite({ path });
      for (const [id, key] of Object.entries(rows)) {
        expect(document.querySelector(`#install a[href="#${id}"]`), id).not.toBeNull();
        expect(document.querySelector(`details#${id} > div`).dataset.i18nHtml).toBe(key);
      }
    }
  });

  it("ends with a way out that asks not to paste the key", async () => {
    await loadSite({ path: "/es" });
    const stuck = document.querySelector("#trouble .stuck");
    expect(stuck.querySelector("a").getAttribute("href")).toMatch(/\/issues\/new$/);
    expect(stuck.textContent).toContain("no pegues tu clave");
  });
});
