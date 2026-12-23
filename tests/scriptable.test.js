import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import runScript from "../scriptable/Garmin Health.js";
import { fakeJwt, installScriptable } from "./scriptable-env.js";

const BASE = "https://personal.connectapi.garmin.com";
const KEY_ID = "garmin_health_api_key";
const TOKEN_ID = "garmin_health_token";
const CACHE = "/docs/garmin-health-cache.json";
const NOW = new Date(2026, 11, 9, 11, 0); // Wednesday 9 Dec 2026, 11:00 local time
const nowSeconds = () => Math.floor(Date.now() / 1000);

// Body Battery samples every 5 minutes: 200 points, so the series is downsampled.
const bbValues = Array.from({ length: 200 }, (_, i) => [i * 300000, i === 5 ? null : 50 + (i % 30)]);

/** The 28 calendar days the widget asks for, 12 Nov → 9 Dec 2026. */
const DATES = Array.from({ length: 28 }, (_, i) => {
  const d = new Date(2026, 10, 12 + i);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
});
const TODAY = DATES.at(-1);

// Synthetic past days: steady values with a little variation; day 3 has no stress reading (Garmin sends -1).
const pastDay = (calendarDate, i) => ({
  calendarDate,
  movement: { steps: { value: 8000 + (i % 4) * 1000, goal: 10000 } },
  calories: { burnedActive: 400 + (i % 3) * 100 },
  intensityMinutes: { moderate: 20, vigorous: i % 2 ? 10 : 0, goal: 150 },
  heartRate: { restingValue: 51 + (i % 3) },
  stress: { avgLevel: i === 3 ? -1 : 28 + (i % 5) },
  pulseOx: { avgValue: 96 },
  respiration: { avgValue: 14 },
  bodyBattery: { latestValue: 40, chargedValue: 50 + (i % 5) },
});
const today = {
  calendarDate: TODAY,
  movement: { steps: { value: 7612, goal: 10000 } },
  calories: { burnedActive: 320 },
  intensityMinutes: { moderate: 10, vigorous: 15, goal: 150 },
  heartRate: { restingValue: 52 },
  stress: { avgLevel: 31 },
  pulseOx: { avgValue: 96 },
  respiration: { avgValue: 14 },
  bodyBattery: { latestValue: 68, chargedValue: 60, drainedValue: 30 },
  wellnessChronology: { endTimestampLocal: "2026-12-09T10:42:00.0" },
};
const summaries = { data: [...DATES.slice(0, -1).map(pastDay), today] };
const sleeps = DATES.slice(-14).map((calendarDate, i) => ({
  calendarDate,
  sleepTimeSeconds: calendarDate === TODAY ? 27000 : 26000,
  sleepScores: { overall: { value: calendarDate === TODAY ? 84 : 78 + (i % 5), qualifierKey: "GOOD" } },
}));
const hrvs = {
  hrvSummaries: DATES.slice(-14).map((calendarDate, i) => ({
    calendarDate,
    lastNightAvg: calendarDate === TODAY ? 48 : 50 + (i % 4),
    baseline: { balancedLow: 45, balancedUpper: 60 },
    status: "BALANCED",
  })),
};

/** A healthy Garmin API. `overrides` maps a path fragment to a response, replacing the default one. */
function garmin(overrides = {}) {
  const responses = {
    personalapitoken: () => ({ status: 200, body: fakeJwt(nowSeconds() + 86400) }),
    dailysummaries: () => ({ status: 200, body: JSON.stringify(summaries) }),
    dailySleepSummaries: () => ({ status: 200, body: JSON.stringify(sleeps) }),
    "hrv-service": () => ({ status: 200, body: JSON.stringify(hrvs) }),
    bodyBattery: () => ({ status: 200, body: JSON.stringify([{ bodyBatteryValuesArray: bbValues }]) }),
    ...overrides,
  };
  return (url, req) => {
    const match = Object.keys(responses).find((fragment) => url.includes(fragment));
    return match ? responses[match](url, req) : { status: 404, body: "" };
  };
}

/** Runs the whole script once with the given Scriptable environment; returns the env and a scope accessor. */
async function run(options = {}) {
  const env = installScriptable(options);
  const get = await runScript();
  return { ...env, get };
}

const withKey = { [KEY_ID]: "my-key" };

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
});

afterEach(() => {
  vi.useRealTimers();
});

describe("widget parameter", () => {
  it("defaults to the activity view with a 500 kcal goal", async () => {
    const { get } = await run();
    expect(get("parseParams")(null)).toEqual({ kcalGoal: 500, view: "activity", theme: "auto" });
  });

  it.each([
    ["salud, kcal=600", { kcalGoal: 600, view: "health" }],
    ["HEALTH;kcal=750", { kcalGoal: 750, view: "health" }],
    ["métricas", { view: "metrics" }],
    ["metricas", { view: "metrics" }],
    ["sueño", { view: "sleep" }],
    ["sueno", { view: "sleep" }],
    ["Estres", { view: "stress" }],
    ["resting", { view: "rhr" }],
    ["battery", { view: "bb" }],
    ["Calorias", { view: "kcal" }],
    ["min", { view: "int" }],
    ["pasos", { view: "steps" }],
    ["min=30", { view: "activity" }],
  ])("reads %s", async (raw, expected) => {
    const { get } = await run();
    expect(get("parseParams")(raw)).toMatchObject(expected);
  });

  it("keeps the goal positive and ignores unknown tokens", async () => {
    const { get } = await run();
    expect(get("parseParams")("kcal=0 foo kcal=abc tema=rosa")).toEqual({
      kcalGoal: 1,
      view: "activity",
      theme: "auto",
    });
  });

  it.each([
    ["theme=white", "white"],
    ["tema=blanco", "white"],
    ["Theme=Dark, kcal=600", "black"],
    ["tema=negro", "black"],
  ])("reads the theme from %s", async (raw, theme) => {
    const { get } = await run();
    expect(get("parseParams")(raw).theme).toBe(theme);
  });

  it("applies the parameter the widget was configured with", async () => {
    const { get } = await run({ widgetParameter: "kcal=900, battery" });
    expect(get("PARAMS")).toEqual({ kcalGoal: 900, view: "bb", theme: "auto" });
  });
});

describe("number formatting", () => {
  it.each([
    ["es", "12.345", "14,0"],
    ["en-GB", "12,345", "14.0"],
  ])("formats for the %s locale", async (language, int, dec) => {
    const { get } = await run({ language });
    expect(get("fmtInt")(12345)).toBe(int);
    expect(get("fmtDec")(14)).toBe(dec);
  });

  it("formats durations as hours and zero-padded minutes", async () => {
    const { get } = await run();
    expect(get("fmtDuration")(27000)).toBe("7h30");
    expect(get("fmtDuration")(3900)).toBe("1h05");
  });

  it("shows a dash for missing values", async () => {
    const { get } = await run();
    for (const name of ["fmtInt", "fmtDec", "fmtDuration", "fmt"]) expect(get(name)(null)).toBe("—");
    expect(get("ratio")(null, 100)).toBe(0);
    expect(get("ratio")(50, 0)).toBe(0);
    expect(get("ratio")(50, 200)).toBe(0.25);
  });
});

describe("normal range and status", () => {
  it("is the mean ± 1.5 standard deviations of the previous days, never narrower than the metric's minimum", async () => {
    const { get } = await run();
    const band = get("normalBand");
    const [lo, hi] = band([50, 52, 51, 53, 52, 99], "rhr"); // sd ≈ 1.0 → ± 2 lpm minimum
    expect(lo).toBeCloseTo(49.6);
    expect(hi).toBeCloseTo(53.6);
    const [wideLo, wideHi] = band([30, 50, 30, 50, 30, 50, 40], "stress"); // sd = 10 → ± 15
    expect(wideLo).toBeCloseTo(25);
    expect(wideHi).toBeCloseTo(55);
  });

  it("needs five previous days and ignores missing ones", async () => {
    const { get } = await run();
    expect(get("normalBand")([50, null, 52, 51, 53, 60], "rhr")).toBeNull();
    expect(get("normalBand")(undefined, "rhr")).toBeNull();
  });

  it.each([
    [44, "rhr", "low", "good"], // a low resting pulse is good news
    [56, "rhr", "high", "bad"],
    [40, "hrv", "low", "bad"],
    [65, "hrv", "high", "good"],
    [50, "hrv", "normal", "good"],
  ])("judges %s %s as %s and %s", async (value, key, st, tone) => {
    const { get } = await run();
    expect(get("judge")(value, [45, 55], key)).toEqual({ st, tone });
  });

  it("has no status without a value or a band", async () => {
    const { get } = await run();
    expect(get("judge")(null, [1, 2], "rhr")).toBeNull();
    expect(get("judge")(5, null, "rhr")).toBeNull();
  });

  it("agrees the word with the metric in Spanish", async () => {
    const { get } = await run();
    expect(get("statusWord")("low", "rhr")).toBe("Bajo");
    expect(get("statusWord")("low", "hrv")).toBe("Baja");
    expect(get("statusWord")("high", "resp")).toBe("Alta");
    expect(get("statusWord")("normal", "rhr")).toBe("Normal");
    const { get: en } = await run({ language: "en" });
    expect(en("statusWord")("low", "hrv")).toBe("Low");
  });

  it("rates sleep with Garmin's own qualifier", async () => {
    const { get } = await run();
    const d = { sleepQualifier: "FAIR", sleepSeconds: 3900, history: { sleep: [80, 82, 79, 81, 80, 90] } };
    expect(get("metricOf")(d, "sleep")).toMatchObject({
      v: 90,
      st: "low",
      tone: "bad",
      word: "Aceptable",
      unit: "1h05",
    });
    expect(get("metricOf")({ history: {} }, "sleep")).toMatchObject({ v: null, text: "—", word: null });
  });

  it("uses Garmin's HRV baseline as the normal range", async () => {
    const { get } = await run();
    const m = get("metricOf")({ hrvBand: [45, 60], history: { hrv: [50, 52, 51, 49, 50, 40] } }, "hrv");
    expect(m).toMatchObject({ band: [45, 60], st: "low", tone: "bad", word: "Baja", unit: "ms" });
  });

  it("compares last night's Body Battery charge with your normal nights", async () => {
    const { get } = await run();
    const d = { bbCharged: 20, history: { bbCharged: [55, 56, 54, 57, 55, 20] } };
    expect(get("chargeOf")(d)).toEqual({ st: "low", tone: "bad", word: "Carga +20" });
    expect(get("chargeOf")({ bbCharged: 20 })).toBeNull();
  });
});

describe("themes", () => {
  it("follows light and dark mode for text and draws charts in greys that read on both", async () => {
    const { get } = await run();
    const ink = get("ink")(0.5);
    expect([ink.hex, ink.alpha, ink.dark.hex]).toEqual(["#12161D", 0.5, "#F3F5F8"]);
    expect(get("themed")("bg", 1, 1).dark.hex).toBe("#161A22");
    expect([get("muted")().alpha, get("muted")().dark.alpha]).toEqual([0.62, 0.6]);
    expect(get("drawn")("gap").hex).toBe("#8A94A6");
    expect(get("drawn")("fill")).toEqual({ hex: "#8A94A6", alpha: 0.28 });
  });

  it.each([
    ["theme=black", "#1C212B", "#F3F5F8", 0.6],
    ["tema=blanco", "#FFFFFF", "#12161D", 0.62],
  ])("draws %s in its own colours", async (widgetParameter, bg, tick, mutedAlpha) => {
    const { get } = await run({ widgetParameter });
    expect(get("themed")("bg", 1, 0)).toEqual({ hex: bg, alpha: 1 });
    expect(get("drawn")("tick").hex).toBe(tick);
    expect(get("drawn")("solid").hex).toBe("#17804A"); // goal met: green in every theme
    expect(get("muted")().alpha).toBe(mutedAlpha);
  });
});

describe("Garmin data", () => {
  it("maps today's summary, sleep, HRV and Body Battery into the widget model", async () => {
    const { get, store } = await run({ keychain: withKey, route: garmin() });
    const data = await get("fetchData")();

    expect(data).toMatchObject({
      steps: 7612,
      stepGoal: 10000,
      kcalActive: 320,
      intensityToday: 40, // 10 moderate + 2 × 15 vigorous
      intensityWeek: 100, // Monday 40 + Tuesday 20 + today 40
      intensityGoal: 150,
      bb: 68,
      bbCharged: 60,
      bbDrained: 30,
      sleepScore: 84,
      sleepQualifier: "GOOD",
      sleepSeconds: 27000,
      hrvBand: [45, 60],
      syncedAt: "10:42",
      fetchedAt: NOW.getTime(),
    });
    // 199 valid samples, every 3rd one kept plus the last: never more than 96 points.
    expect(data.bbSeries.length).toBeLessThanOrEqual(96);
    expect(data.bbSeries.at(-1)).toEqual(bbValues.at(-1));
    expect(data.bbSeries.every(([, level]) => level != null)).toBe(true);
    expect(JSON.parse(store.get(TOKEN_ID)).exp).toBe(nowSeconds() + 86400);
  });

  it("keeps 28 days of history per metric, today last", async () => {
    const { get } = await run({ keychain: withKey, route: garmin() });
    const { history } = await get("fetchData")();
    for (const series of Object.values(history)) expect(series).toHaveLength(28);
    expect(history.rhr.at(-1)).toBe(52);
    expect(history.steps.at(-1)).toBe(7612);
    expect(history.intensity.at(-1)).toBe(40);
    expect(history.stress[3]).toBeNull(); // Garmin's -1 means no reading
    expect(history.sleep.slice(0, 14).every((v) => v == null)).toBe(true); // sleep and HRV: last 14 days
    expect([history.sleep.at(-1), history.hrv.at(-1)]).toEqual([84, 48]);
  });

  it("asks for 28 days of summaries and 14 of sleep and HRV", async () => {
    const { get, requests } = await run({ keychain: withKey, route: garmin() });
    await get("fetchData")();
    const urls = requests.map((r) => r.url);
    expect(urls).toContainEqual(expect.stringContaining("dailysummaries?startDate=2026-11-12&endDate=2026-12-09"));
    expect(urls).toContainEqual(
      expect.stringContaining("dailySleepSummariesByDate?startDate=2026-11-26&endDate=2026-12-09"),
    );
    expect(urls).toContainEqual(expect.stringContaining("/hrv-service/hrv/daily/2026-11-26/2026-12-09"));
  });

  it("counts calendar days from noon, so a clock change never repeats a date", async () => {
    const { get } = await run();
    expect(get("lastDays")(3, new Date(2026, 2, 30, 0, 30))).toEqual(["2026-03-28", "2026-03-29", "2026-03-30"]);
    expect(get("lastDays")(2, new Date(2026, 9, 26, 23, 30))).toEqual(["2026-10-25", "2026-10-26"]);
  });

  it("falls back to yesterday's Body Battery and leaves optional metrics empty when they fail", async () => {
    const yesterday = {
      calendarDate: "2026-12-08",
      intensityMinutes: { moderate: 30 },
      bodyBattery: { latestValue: 40 },
    };
    const { get } = await run({
      keychain: withKey,
      route: garmin({
        dailysummaries: () => ({ status: 200, body: JSON.stringify({ data: [yesterday, { calendarDate: TODAY }] }) }),
        dailySleepSummaries: () => ({ status: 500, body: "" }),
        "hrv-service": () => ({ status: 404, body: "" }),
        bodyBattery: () => ({ status: 200, body: "" }),
      }),
    });
    const data = await get("fetchData")();
    expect(data).toMatchObject({
      bb: 40,
      steps: null,
      intensityToday: null,
      intensityWeek: 30,
      sleepScore: null,
      hrvBand: null,
      syncedAt: null,
      bbSeries: [],
    });
    expect(data.history.hrv.every((v) => v == null)).toBe(true);
  });

  it("copes with an empty summaries response", async () => {
    const { get } = await run({
      keychain: withKey,
      route: garmin({ dailysummaries: () => ({ status: 200, body: "{}" }) }),
    });
    const data = await get("fetchData")();
    expect(data).toMatchObject({ steps: null, bb: null, intensityWeek: 0 });
  });
});

describe("token and requests", () => {
  // Run from the app with the menu dismissed, so loading the script makes no requests of its own.
  const idle = (options) => run({ runsInWidget: false, ...options });
  const validFor = (seconds) => JSON.stringify({ token: "cached", exp: nowSeconds() + seconds });

  it("reuses a cached token with more than an hour left", async () => {
    const { get, requests } = await idle({ keychain: { ...withKey, [TOKEN_ID]: validFor(7200) }, route: garmin() });
    expect(await get("getToken")()).toBe("cached");
    expect(requests).toHaveLength(0);
  });

  it("asks for a new token with the API key in a form-encoded POST", async () => {
    const { get, requests } = await idle({ keychain: { ...withKey, [TOKEN_ID]: validFor(600) }, route: garmin() });
    const token = await get("getToken")();
    expect(token).not.toBe("cached");
    expect(requests[0]).toMatchObject({ method: "POST", body: "" });
    expect(requests[0].url).toBe(`${BASE}/personalapitoken-service/personal-api/personal-api-key/token`);
    expect(requests[0].headers.Authorization).toBe("ApiKey my-key");
  });

  it("keeps a still-valid token when Garmin's token endpoint times out", async () => {
    const { get, requests } = await idle({
      keychain: { ...withKey, [TOKEN_ID]: validFor(600) },
      route: garmin({ personalapitoken: () => ({ status: 504, body: "Gateway Timeout" }) }),
    });
    expect(await get("getToken")()).toBe("cached");
    expect(requests).toHaveLength(3); // the 5xx is retried twice
    expect(console.warn).toHaveBeenCalledWith(expect.stringContaining("Token HTTP 504"));
  });

  it("fails when there is no usable token to fall back to", async () => {
    const { get } = await idle({
      keychain: withKey,
      route: garmin({ personalapitoken: () => ({ status: 401, body: "bad key" }) }),
    });
    await expect(get("getToken")()).rejects.toMatchObject({
      keyRejected: true,
      message: expect.stringContaining("Garmin no acepta tu clave"),
    });
    expect(console.warn).toHaveBeenCalledWith("Token HTTP 401: bad key");
  });

  it("forces a new token once when an API call returns 401", async () => {
    let calls = 0;
    const { get, requests } = await idle({
      keychain: { ...withKey, [TOKEN_ID]: validFor(7200) },
      route: garmin({
        "hrv-service": () => (++calls === 1 ? { status: 401 } : { status: 200, body: '{"ok":true}' }),
      }),
    });
    expect(await get("api")("/hrv-service/hrv/2026-12-09")).toEqual({ ok: true });
    expect(requests.map((r) => r.method)).toEqual(["GET", "POST", "GET"]);
    expect(requests[2].headers.Authorization).not.toBe("Bearer cached");
  });

  it("reports the failing path without its query", async () => {
    const { get } = await idle({
      keychain: { ...withKey, [TOKEN_ID]: validFor(7200) },
      route: garmin({ dailysummaries: () => ({ status: 403 }) }),
    });
    await expect(get("api")("/usersummary-service/v2/dailysummaries?startDate=x")).rejects.toThrow(
      "/usersummary-service/v2/dailysummaries HTTP 403",
    );
  });

  it("returns null for an empty body", async () => {
    const { get } = await idle({
      keychain: { ...withKey, [TOKEN_ID]: validFor(7200) },
      route: garmin({ "hrv-service": () => ({ status: 200, body: "" }) }),
    });
    expect(await get("api")("/hrv-service/hrv/x")).toBeNull();
  });
});

describe("cache", () => {
  it("stores fresh data", async () => {
    const { get, fs } = await run({ keychain: withKey, route: garmin() });
    const result = await get("loadData")();
    expect(result).toMatchObject({ stale: false, error: null });
    expect(JSON.parse(fs.get(CACHE)).steps).toBe(7612);
  });

  it("serves the last data as stale when Garmin fails", async () => {
    const { get } = await run({
      keychain: withKey,
      files: { [CACHE]: JSON.stringify({ steps: 1234 }) },
      route: garmin({ dailysummaries: () => ({ status: 503 }) }),
    });
    expect(await get("loadData")()).toEqual({
      data: { steps: 1234 },
      stale: true,
      error: "/usersummary-service/v2/dailysummaries HTTP 503",
    });
  });

  it.each([401, 403])("never paints the cache over a rejected key (token HTTP %i)", async (status) => {
    const { get } = await run({
      keychain: withKey,
      files: { [CACHE]: JSON.stringify({ steps: 1234 }) },
      route: garmin({ personalapitoken: () => ({ status, body: "expired" }) }),
    });
    expect(await get("loadData")()).toMatchObject({ data: null, keyRejected: true });
  });

  it("says the key expired on the widget, in a few words on the Lock Screen", async () => {
    const rejected = garmin({ personalapitoken: () => ({ status: 401, body: "expired" }) });
    const files = { [CACHE]: JSON.stringify({ steps: 1234 }) };
    const home = await run({ keychain: withKey, files, widgetFamily: "medium", route: rejected });
    expect(home.texts).toContain(
      "Garmin no acepta tu clave: ha caducado, se ha borrado o no se pegó entera. Ponla de nuevo o crea otra en Garmin Connect, y cámbiala en Scriptable → Cambiar clave.",
    );
    const lock = await run({
      language: "en",
      keychain: withKey,
      files,
      widgetFamily: "accessoryRectangular",
      route: rejected,
    });
    expect(lock.texts).toEqual(expect.arrayContaining(["Garmin ⚠︎", "Key not accepted"]));
  });

  it("offers to change a rejected key from the preview", async () => {
    const { presented, store } = await run({
      runsInWidget: false,
      keychain: withKey,
      alerts: [0, 0, 0],
      alertText: "new-key",
      route: garmin({ personalapitoken: () => ({ status: 401, body: "expired" }) }),
    });
    expect(presented[1].title).toBe("Clave no válida");
    expect(presented[1].actions[0]).toBe("Cambiar clave");
    expect(store.get(KEY_ID)).toBe("new-key");
  });

  it("leaves a rejected key alone when the alert is closed", async () => {
    const { presented, store } = await run({
      runsInWidget: false,
      keychain: withKey,
      alerts: [0, -1],
      route: garmin({ personalapitoken: () => ({ status: 401, body: "expired" }) }),
    });
    expect(presented).toHaveLength(2);
    expect(store.get(KEY_ID)).toBe("my-key");
  });

  it("returns the error when there is nothing cached", async () => {
    const { get } = await run({ keychain: withKey, route: garmin({ dailysummaries: () => ({ status: 503 }) }) });
    expect(await get("loadData")()).toMatchObject({ data: null, stale: true });
  });
});

describe("widgets", () => {
  const families = ["small", "medium", "large", "accessoryCircular", "accessoryRectangular", "accessoryInline"];
  const views = [
    "activity",
    "steps",
    "kcal",
    "int",
    "health",
    "metrics",
    "bb",
    "rhr",
    "hrv",
    "sleep",
    "resp",
    "spo2",
    "stress",
  ];
  /** Texts of one widget built from `data`, or from the healthy API's data (each run installs fresh globals). */
  async function textsOf(family, view, data = null, options = {}) {
    let model = data;
    if (!model) {
      const fetched = await run({ keychain: withKey, route: garmin(), ...options });
      model = await fetched.get("fetchData")();
    }
    const { get, texts } = await run({ keychain: withKey, ...options });
    texts.length = 0;
    get("build")(family, model, options.stale ?? false, view);
    return texts;
  }

  it("asks to open the app when there is no API key", async () => {
    const { script, texts } = await run({ language: "en" });
    expect(texts).toContain("Open the script in Scriptable to add your key.");
    expect(script.setWidget).toHaveBeenCalledOnce();
    expect(script.complete).toHaveBeenCalledOnce();
  });

  it("schedules the next refresh in 15 minutes", async () => {
    const { script } = await run();
    expect(script.setWidget.mock.calls[0][0].refreshAfterDate).toEqual(new Date(NOW.getTime() + 15 * 60 * 1000));
  });

  it("shows the error on a Lock Screen widget when there is no data", async () => {
    const { texts } = await run({
      keychain: withKey,
      widgetFamily: "accessoryRectangular",
      route: garmin({ dailysummaries: () => ({ status: 500 }) }),
    });
    expect(texts).toContain("Garmin ⚠︎");
    expect(texts.some((t) => t.includes("/usersummary-service/v2/dailysummaries HTTP 500"))).toBe(true);
  });

  it.each(families)("builds the %s activity widget", async (widgetFamily) => {
    const { script, texts } = await run({ keychain: withKey, widgetFamily, route: garmin() });
    expect(script.setWidget).toHaveBeenCalledOnce();
    expect(texts).not.toContainEqual(expect.stringContaining("Error"));
  });

  it.each(["salud", "métricas", "reposo", "battery"])(
    "builds every size with the %s parameter",
    async (widgetParameter) => {
      for (const widgetFamily of [...families, "extraLarge"]) {
        const { script } = await run({ keychain: withKey, widgetFamily, widgetParameter, route: garmin() });
        expect(script.setWidget).toHaveBeenCalledOnce();
      }
    },
  );

  it.each([
    ["tema=blanco", "medium"],
    ["salud, tema=blanco", "large"],
    ["health, theme=black", "small"],
    ["theme=white", "large"],
  ])("builds a widget with %s (%s)", async (widgetParameter, widgetFamily) => {
    const { script } = await run({ keychain: withKey, widgetFamily, widgetParameter, route: garmin() });
    expect(script.setWidget).toHaveBeenCalledOnce();
  });

  it("shows steps with the percentage of the goal and the sync time on the small card", async () => {
    const texts = await textsOf("small", "activity");
    expect(texts).toEqual(expect.arrayContaining(["Pasos", "10:42", "7.612", "76 % de 10.000"]));
  });

  it("shows steps, active calories and today's intensity minutes side by side on the medium card", async () => {
    const texts = await textsOf("medium", "activity");
    expect(texts).toEqual([
      "Pasos",
      "7.612",
      "76 % de 10.000",
      "Calorías",
      "320",
      "64 % de 500",
      "10:42",
      "Min. hoy",
      "40",
      "Hecho",
    ]);
  });

  it("measures today's minutes against a seventh of the weekly goal and keeps the week on the small card", async () => {
    const data = { steps: 1, intensityToday: 27, intensityWeek: 190, intensityGoal: 500, bbSeries: [], history: {} };
    const texts = await textsOf("small", "int", data);
    expect(texts).toEqual(expect.arrayContaining(["Min. hoy", "27", "min", "38 % de 71", "Semana 190 de 500"]));
    expect(await textsOf("small", "int", { ...data, intensityGoal: null })).not.toContainEqual(
      expect.stringContaining("Semana"),
    );
  });

  it("says Done once a goal is met", async () => {
    const texts = await textsOf("small", "kcal", null, { widgetParameter: "kcal=300" });
    expect(texts).toEqual(expect.arrayContaining(["Calorías", "320", "kcal", "Hecho"]));
  });

  it("adds the last 7 days, with how many met the goal, on the large card", async () => {
    const texts = await textsOf("large", "activity");
    expect(texts).toEqual(expect.arrayContaining(["76 % de 10.000", "64 % de 500", "Hecho", "Pasos, últimos 7 días"]));
    expect(texts.filter((t) => /^\d de 7 hechos$/.test(t))).toHaveLength(1);
    expect(texts.slice(-7)).toEqual(["J", "V", "S", "D", "L", "M", "X"]);
  });

  it("keeps the last known step goal before today's first sync, so the previous days still count", async () => {
    const past = { data: summaries.data.slice(0, -1) };
    const { get } = await run({
      keychain: withKey,
      route: garmin({ dailysummaries: () => ({ status: 200, body: JSON.stringify(past) }) }),
    });
    expect(await get("fetchData")()).toMatchObject({ steps: null, stepGoal: 10000 });
  });

  it("asks to open Garmin Connect when nothing has synced today, without a sync time", async () => {
    const data = { syncedAt: "06:58", bbSeries: [], history: {} };
    for (const family of ["small", "medium", "large"]) {
      const texts = await textsOf(family, "activity", data);
      expect(texts).toEqual(expect.arrayContaining(["Sin sincronizar hoy", "Abre Garmin Connect"]));
      expect(texts).not.toContain("06:58");
    }
  });

  it("marks the time with ⚠︎ when painting the cache", async () => {
    const texts = await textsOf("small", "rhr", null, { stale: true });
    expect(texts).toContain("⚠︎ 10:42");
  });

  it("shows a body metric with its unit and status", async () => {
    const texts = await textsOf("small", "rhr");
    expect(texts).toEqual(expect.arrayContaining(["Reposo", "52", "lpm", "Normal", "50–54"]));
    const sleep = await textsOf("small", "sleep");
    expect(sleep).toEqual(expect.arrayContaining(["Sueño", "84", "7h30", "Bueno"]));
  });

  it("sizes the cards for the phone's medium widget width", async () => {
    const { get } = await run({ runsInWidget: false });
    const mediumWidth = get("mediumWidth");
    expect(mediumWidth(undefined)).toBe(364);
    expect(mediumWidth({ width: 430, height: 932 })).toBe(364);
    expect(mediumWidth({ width: 896, height: 414 })).toBe(360);
    expect(mediumWidth({ width: 414, height: 736 })).toBe(348);
    expect(mediumWidth({ width: 393, height: 852 })).toBe(338);
    expect(mediumWidth({ width: 375, height: 812 })).toBe(329);
    expect(mediumWidth({ width: 375, height: 667 })).toBe(321);
    expect(mediumWidth({ width: 360, height: 780 })).toBe(329);
    expect(mediumWidth({ width: 320, height: 568 })).toBe(292);
  });

  it("gives your normal range in figures, but not for sleep, which keeps Garmin's word", async () => {
    const { get } = await run({ runsInWidget: false });
    const rangeText = get("rangeText");
    expect(rangeText({ key: "rhr", band: [47.2, 53.4] })).toBe("47–53");
    expect(rangeText({ key: "resp", band: [13.5, 15] })).toBe("13,5–15,0");
    expect(rangeText({ key: "sleep", band: [70, 90] })).toBe("");
    expect(rangeText({ key: "rhr", band: null })).toBe("");
  });

  it("shows Body Battery with last night's charge and what was drained", async () => {
    const texts = await textsOf("medium", "health");
    expect(texts).toEqual(expect.arrayContaining(["Body Battery", "68", "%", "Carga +60", "−30 gastada hoy"]));
  });

  it("names every body metric on the metrics and large health cards", async () => {
    const medium = await textsOf("medium", "metrics");
    expect(medium).toEqual(expect.arrayContaining(["Métricas", "Reposo", "HRV", "Resp.", "SpO2", "Estrés", "14,0"]));
    const small = await textsOf("small", "metrics");
    expect(small).toEqual(expect.arrayContaining(["HRV", "Reposo", "Sueño", "Estrés"]));
    const large = await textsOf("large", "health");
    expect(large).toEqual(
      expect.arrayContaining(["Sueño", "HRV", "Reposo", "Estrés", "Respiración", "Oxígeno", "Bueno, 7h30"]),
    );
  });

  it("writes steps, active calories and today's intensity on the inline widget", async () => {
    const { texts } = await run({ keychain: withKey, widgetFamily: "accessoryInline", route: garmin() });
    expect(texts).toEqual(["7.612 · 320 kcal · 40 min"]);
  });

  it("writes Body Battery, HRV and resting pulse inline with the health parameter before any activity", async () => {
    const data = { bb: 68, bbSeries: [], history: { hrv: [48], rhr: [52] } };
    expect(await textsOf("accessoryInline", "health", data)).toEqual(["BB 68 · HRV 48 · 52 lpm"]);
    expect(await textsOf("accessoryInline", "activity", data)).toEqual(["Sin sincronizar hoy"]);
  });

  describe("large health card sentence", () => {
    const metric = (key, tone) => ({ key, st: tone === "bad" ? "high" : "normal", tone });
    const sentence = async (d, metrics, language = "es") => {
      const { get } = await run({ runsInWidget: false, language });
      return get("healthSentence")(d, metrics).map((l) => l.text);
    };

    it("sums up the night, Body Battery and what is worth a look", async () => {
      const d = { sleepQualifier: "GOOD", bb: 72 };
      const [hrv, stress, spo2] = ["hrv", "stress", "spo2"].map((key) => metric(key, "bad"));
      const lead = ["Buena noche y 72 %", "de batería."];
      expect(await sentence(d, [stress])).toEqual([...lead, "Ojo al estrés."]);
      expect(await sentence(d, [hrv, stress])).toEqual([...lead, "Ojo a la HRV y al estrés."]);
      expect(await sentence(d, [hrv, stress, spo2])).toEqual([...lead, "Ojo a 3 métricas."]);
      expect(await sentence(d, [metric("hrv", "good")])).toEqual([...lead, "Lo demás, bien."]);
      expect(await sentence(d, [stress, hrv], "en")).toEqual([
        "You slept well.",
        "Body Battery 72%.",
        "Watch your stress and HRV.",
      ]);
      expect(await sentence(d, [hrv, stress, spo2], "en")).toContain("Watch 3 metrics.");
    });

    it("leaves out what the watch did not measure", async () => {
      expect(await sentence({ bb: 40 }, [])).toEqual(["40 % de batería."]);
      expect(await sentence({ sleepQualifier: "POOR", bb: null }, [])).toEqual(["Mala noche."]);
      expect(await sentence({ bb: null }, [])).toEqual(["Sin datos de hoy."]);
      expect(await sentence({ bb: null }, [], "en")).toEqual(["No data today."]);
    });

    it("puts the metrics to look at first", async () => {
      const { get } = await run({ keychain: withKey, route: garmin() });
      const data = await get("fetchData")();
      data.history.stress = [...data.history.stress.slice(0, -1), 70];
      const texts = await textsOf("large", "health", data);
      expect(texts).toContain("Ojo al estrés.");
      expect(texts.indexOf("Estrés")).toBeLessThan(texts.indexOf("Sueño"));
    });
  });

  it("gives each tank its figure in the rectangular Lock Screen widget, thousands shortened", async () => {
    expect(await textsOf("accessoryRectangular", "activity")).toEqual(["7,6k", "320", "40"]);
    const { get } = await run({ runsInWidget: false });
    expect([null, 0, 999, 1000, 9999, 10000, 23456].map(get("fmtShort"))).toEqual([
      "—",
      "0",
      "999",
      "1,0k",
      "9,9k",
      "10k",
      "23k",
    ]);
  });

  it("asks to open Garmin Connect on the rectangular Lock Screen widget before any sync", async () => {
    const texts = await textsOf("accessoryRectangular", "activity", { bbSeries: [], history: {} });
    expect(texts).toEqual(["Sin sincronizar hoy", "Abre Garmin Connect"]);
  });

  it("shows calories, today's minutes and steps on the Lock Screen with the min view", async () => {
    const texts = await textsOf("accessoryRectangular", "int");
    expect(texts).toEqual(["320", "40", "7,6k"]);
  });

  it("shows Body Battery, sleep and HRV on the rectangular health widget", async () => {
    expect(await textsOf("accessoryRectangular", "health")).toEqual(["68", "84", "48"]);
  });

  it.each([
    ["activity", "7,6k"],
    ["kcal", "320"],
    ["int", "40"],
    ["health", "68"],
    ["metrics", "68"],
    ["rhr", "52"],
  ])("shows one figure on the circular Lock Screen widget (%s)", async (view, figure) => {
    expect(await textsOf("accessoryCircular", view)).toEqual([figure]);
  });

  it("fills a Lock Screen tank only for a goal or a score, and only a met goal to the top", async () => {
    const { get } = await run({ runsInWidget: false });
    const lockItem = get("lockItem");
    const d = { steps: 12000, stepGoal: 10000, bb: 100, history: { hrv: [58] } };
    expect(lockItem(d, "steps").level).toBeGreaterThanOrEqual(1);
    expect(lockItem(d, "bb").level).toBeLessThan(1);
    expect(lockItem(d, "hrv").level).toBe(0);
  });

  it("puts a body metric's normal range in the middle third of its gauge and today on that scale", async () => {
    const { get } = await run({ runsInWidget: false });
    const levelOf = get("levelOf");
    expect(levelOf({ v: 49, band: [50, 56] })).toBeCloseTo(5 / 18);
    expect(levelOf({ v: 90, band: [50, 56] })).toBe(1);
    expect(levelOf({ v: null, band: [50, 56] })).toBeNull();
    expect(levelOf({ v: 50, band: null })).toBeNull();
    expect(levelOf({ v: 50, band: [50, 50] })).toBeCloseTo(1 / 3);
  });

  it("builds every widget with stale and missing data", async () => {
    const { get } = await run({ keychain: withKey });
    const empty = { bbSeries: [] };
    for (const family of [...families, "extraLarge"]) {
      for (const view of views) expect(() => get("build")(family, empty, true, view)).not.toThrow();
    }
  });
});

describe("app menu", () => {
  it("asks for the key on first run and stores it", async () => {
    const { store, presented } = await run({ runsInWidget: false, alerts: [0, -1], alertText: "  new-key " });
    expect(presented[0].title).toBe("Clave de Garmin");
    expect(store.get(KEY_ID)).toBe("new-key");
  });

  it("confirms a saved key by its last four characters", async () => {
    const { presented } = await run({ runsInWidget: false, alerts: [0, 0, -1], alertText: "gk_abcd1234" });
    expect(presented[1].title).toBe("Clave guardada");
    expect(presented[1].message).toContain("«…1234»");
    const en = await run({ language: "en", runsInWidget: false, alerts: [0, 0, -1], alertText: "gk_abcd1234" });
    expect(en.presented[1]).toMatchObject({ title: "Key saved" });
    expect(en.presented[1].message).toContain('"…1234"');
  });

  it("does nothing when the key prompt is cancelled or left empty", async () => {
    const cancelled = await run({ runsInWidget: false, alerts: [-1] });
    expect(cancelled.store.has(KEY_ID)).toBe(false);
    const empty = await run({ runsInWidget: false, alerts: [0], alertText: "  " });
    expect(empty.store.has(KEY_ID)).toBe(false);
    expect(empty.presented).toHaveLength(1);
  });

  it("drops the old token when the key changes", async () => {
    const changeKey = 8;
    const { store } = await run({
      runsInWidget: false,
      keychain: { ...withKey, [TOKEN_ID]: "old" },
      alerts: [changeKey, 0],
      alertText: "other-key",
    });
    expect(store.get(KEY_ID)).toBe("other-key");
    expect(store.has(TOKEN_ID)).toBe(false);
  });

  it.each([0, 1, 2, 3, 4, 5, 6])("opens preview %i", async (option) => {
    const { presented, requests } = await run({
      runsInWidget: false,
      keychain: withKey,
      alerts: [option],
      route: garmin(),
    });
    expect(presented[0].actions).toHaveLength(10);
    expect(requests.length).toBeGreaterThan(0);
  });

  it("previews an error message when there is no data", async () => {
    const { texts } = await run({
      runsInWidget: false,
      keychain: withKey,
      alerts: [0],
      route: garmin({ dailysummaries: () => ({ status: 500 }) }),
    });
    expect(texts).toContain(
      "No se pudieron cargar tus datos de Garmin. Se reintenta en 15 min. (/usersummary-service/v2/dailysummaries HTTP 500)",
    );
  });

  it("previews stale data with a warning", async () => {
    await run({
      runsInWidget: false,
      keychain: withKey,
      files: { [CACHE]: JSON.stringify({ steps: 1, bbSeries: [] }) },
      alerts: [0],
      route: garmin({ dailysummaries: () => ({ status: 500 }) }),
    });
    expect(console.warn).toHaveBeenCalledWith(expect.stringContaining("Usando caché"));
  });

  it("shows the current data without the Body Battery series", async () => {
    const viewData = 7;
    const { presented } = await run({ runsInWidget: false, keychain: withKey, alerts: [viewData, 0], route: garmin() });
    expect(presented[1].title).toBe("Datos actuales");
    expect(presented[1].message).toContain('"bbSeries": "67 points"');
    expect(presented[1].message).toContain('"history": "28 days"');
  });

  it("shows the cache error when data comes from the cache", async () => {
    const viewData = 7;
    const { presented } = await run({
      runsInWidget: false,
      keychain: withKey,
      alerts: [viewData, 0],
      route: garmin({ dailysummaries: () => ({ status: 500 }) }),
    });
    expect(presented[1].title).toBe("Caché (error: /usersummary-service/v2/dailysummaries HTTP 500)");
  });

  describe("self-update", () => {
    const checkUpdate = 9;
    const source = (version) => `// Garmin Health widget\nconst VERSION = "${version}";\n`;

    it("installs a newer version next to the current script", async () => {
      const { presented, fs } = await run({
        runsInWidget: false,
        keychain: withKey,
        alerts: [checkUpdate, 0],
        route: () => ({ status: 200, body: source("9.9.9") }),
      });
      expect(fs.get("/docs/Garmin Health.js")).toBe(source("9.9.9"));
      expect(presented[1]).toMatchObject({ title: "Actualizado", message: "Instalada: 9.9.9 (antes: 4.1.0)" });
    });

    it("says when it is already up to date", async () => {
      const { presented } = await run({
        runsInWidget: false,
        keychain: withKey,
        alerts: [checkUpdate, 0],
        route: () => ({ status: 200, body: source("4.1.0") }),
      });
      expect(presented[1].title).toBe("Ya tienes la última versión");
    });

    it("refuses anything that is not the widget", async () => {
      const { presented, fs } = await run({
        runsInWidget: false,
        keychain: withKey,
        alerts: [checkUpdate, 0],
        route: () => ({ status: 200, body: "<html>captive portal</html>" }),
      });
      expect(fs.size).toBe(0);
      expect(presented[1]).toMatchObject({ title: "No se pudo actualizar", message: "HTTP 200" });
    });
  });
});
