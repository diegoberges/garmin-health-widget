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

const summaries = {
  data: [
    { calendarDate: "2026-12-07", intensityMinutes: { moderate: 20, vigorous: 10 } },
    { calendarDate: "2026-12-08", intensityMinutes: { moderate: 30 }, bodyBattery: { latestValue: 40 } },
    {
      calendarDate: "2026-12-09",
      movement: {
        steps: { value: 7612, goal: 10000, distanceInMeters: 5800 },
        floorsAscended: { value: 8, goal: 10 },
      },
      calories: { burnedActive: 320, burnedTotal: 2210 },
      intensityMinutes: { moderate: 10, vigorous: 15, goal: 150 },
      heartRate: { restingValue: 52 },
      stress: { avgLevel: 31 },
      pulseOx: { avgValue: 96 },
      respiration: { avgValue: 14 },
      bodyBattery: { latestValue: 68, minValue: 20, maxValue: 90, chargedValue: 60, drainedValue: 30 },
      wellnessChronology: { endTimestampLocal: "2026-12-09T10:42:00.0" },
    },
  ],
};

/** A healthy Garmin API. `overrides` maps a path fragment to a response, replacing the default one. */
function garmin(overrides = {}) {
  const responses = {
    personalapitoken: () => ({ status: 200, body: fakeJwt(nowSeconds() + 86400) }),
    dailysummaries: () => ({ status: 200, body: JSON.stringify(summaries) }),
    dailySleep: () => ({
      status: 200,
      body: JSON.stringify({ sleepScores: { overall: { value: 84, qualifierKey: "GOOD" } }, sleepTimeSeconds: 27000 }),
    }),
    "hrv-service": () => ({
      status: 200,
      body: JSON.stringify({ hrvSummary: { lastNightAvg: 48, weeklyAvg: 50, status: "BALANCED" } }),
    }),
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
    expect(get("parseParams")(null)).toEqual({ kcalGoal: 500, minGoal: null, health: false, theme: "auto" });
  });

  it("reads the calorie and intensity goals and the health view in either language, combined", async () => {
    const { get } = await run();
    const parse = get("parseParams");
    expect(parse("salud, kcal=600, min=30")).toEqual({ kcalGoal: 600, minGoal: 30, health: true, theme: "auto" });
    expect(parse("HEALTH;kcal=750")).toEqual({ kcalGoal: 750, minGoal: null, health: true, theme: "auto" });
  });

  it("keeps the goals positive and ignores unknown tokens", async () => {
    const { get } = await run();
    expect(get("parseParams")("kcal=0 min=0 foo kcal=abc tema=rosa")).toEqual({
      kcalGoal: 1,
      minGoal: 1,
      health: false,
      theme: "auto",
    });
  });

  it.each([
    ["tema=color", "color"],
    ["theme=white", "white"],
    ["tema=blanco", "white"],
    ["Theme=Dark, kcal=600", "black"],
    ["tema=negro", "black"],
  ])("reads the theme from %s", async (raw, theme) => {
    const { get } = await run();
    expect(get("parseParams")(raw).theme).toBe(theme);
  });

  it("applies the parameter the widget was configured with", async () => {
    const { get } = await run({ widgetParameter: "kcal=900, min=45" });
    expect(get("PARAMS")).toEqual({ kcalGoal: 900, minGoal: 45, health: false, theme: "auto" });
  });

  it("computes the daily intensity goal from Garmin's weekly goal or the min= override", async () => {
    const { get } = await run();
    const goal = get("dailyIntensityGoal");
    expect(goal({ intensityGoal: 150 })).toBe(21);
    expect(goal({ intensityGoal: 500 })).toBe(71);
    expect(goal({ intensityGoal: 1 })).toBe(1);
    expect(goal({ intensityGoal: null })).toBeNull();

    const { get: custom } = await run({ widgetParameter: "min=30" });
    expect(custom("dailyIntensityGoal")({ intensityGoal: 150 })).toBe(30);
    expect(custom("dailyIntensityGoal")({ intensityGoal: null })).toBe(30);
  });
});

describe("number formatting", () => {
  it.each([
    ["es", "12.345", "7,6k", "5,8 km"],
    ["en-GB", "12,345", "7.6k", "5.8 km"],
  ])("formats for the %s locale", async (language, int, k, km) => {
    const { get } = await run({ language });
    expect(get("fmtInt")(12345)).toBe(int);
    expect(get("fmtK")(7612)).toBe(k);
    expect(get("fmtKm")(5800)).toBe(km);
  });

  it("drops a trailing .0 and keeps small numbers whole", async () => {
    const { get } = await run();
    expect(get("fmtK")(7000)).toBe("7k");
    expect(get("fmtK")(842.4)).toBe("842");
  });

  it("formats durations as hours and zero-padded minutes", async () => {
    const { get } = await run();
    expect(get("fmtDuration")(27000)).toBe("7h30");
    expect(get("fmtDuration")(3900)).toBe("1h05");
  });

  it("shows a dash for missing values", async () => {
    const { get } = await run();
    for (const name of ["fmtInt", "fmtK", "fmtKm", "fmtDuration", "fmt"]) expect(get(name)(null)).toBe("—");
    expect(get("ratio")(null, 100)).toBe(0);
    expect(get("ratio")(50, 0)).toBe(0);
    expect(get("ratio")(50, 200)).toBe(0.25);
  });
});

describe("status colors", () => {
  it.each([
    [90, "#05773B", "#27D271"],
    [60, "#4D7800", "#94D53C"],
    [30, "#875900", "#E6A400"],
    [10, "#B02B27", "#FF655A"],
  ])("Body Battery %s → %s on light, %s on dark", async (value, light, dark) => {
    const { get } = await run();
    const color = get("bbColor")(value);
    expect([color.hex, color.dark.hex]).toEqual([light, dark]);
    expect(get("bbColor")(value, true).hex).toBe(dark);
  });

  it.each([
    [85, "#27D271"],
    [65, "#00C6E8"],
    [45, "#E6A400"],
    [20, "#FF655A"],
  ])("sleep score %s → %s on a dark ground", async (value, hex) => {
    const { get } = await run();
    expect(get("scoreColor")(value).dark.hex).toBe(hex);
  });

  it("is gray when there is no value", async () => {
    const { get } = await run();
    expect(get("bbColor")(null).hex).toBe("#8E8E93");
    expect(get("scoreColor")(null).hex).toBe("#8E8E93");
    expect(get("hrvColor")(undefined).hex).toBe("#8E8E93");
  });

  it("maps HRV status", async () => {
    const { get } = await run();
    expect(get("hrvColor")("BALANCED").dark.hex).toBe("#27D271");
    expect(get("hrvColor")("POOR").dark.hex).toBe("#FF655A");
  });

  it("uses one fixed colour when the theme is chosen", async () => {
    const { get: black } = await run({ widgetParameter: "tema=negro" });
    expect(black("bbColor")(90)).toEqual({ hex: "#27D271", alpha: 1 });
    const { get: white } = await run({ widgetParameter: "theme=white" });
    expect(white("bbColor")(90)).toEqual({ hex: "#05773B", alpha: 1 });
  });
});

describe("themes", () => {
  it("follows light and dark mode by default", async () => {
    const { get } = await run();
    const ink = get("ink")(0.5);
    expect([ink.hex, ink.alpha, ink.dark.hex]).toEqual(["#13294B", 0.5, "#FFFFFF"]);
    expect(get("themed")("bg", 1, 1).dark.hex).toBe("#0D1016");
    expect(get("drawn")("steps").hex).toBe("#4A93FE");
  });

  it.each([
    ["tema=color", "#B4DDF6", "#1A4FB0"],
    ["theme=black", "#1B2029", "#4A93FE"],
    ["tema=blanco", "#FFFFFF", "#1D5FD0"],
  ])("draws %s in its own colours", async (widgetParameter, bg, steps) => {
    const { get } = await run({ widgetParameter });
    expect(get("themed")("bg", 1, 0)).toEqual({ hex: bg, alpha: 1 });
    expect(get("drawn")("steps").hex).toBe(steps);
  });
});

describe("Garmin data", () => {
  it("maps today's summary, sleep, HRV and Body Battery into the widget model", async () => {
    const { get, store } = await run({ keychain: withKey, route: garmin() });
    const data = await get("fetchData")();

    expect(data).toMatchObject({
      steps: 7612,
      stepGoal: 10000,
      distance: 5800,
      floors: 8,
      floorGoal: 10,
      kcalActive: 320,
      kcalTotal: 2210,
      intensityToday: 40, // 10 moderate + 2 × 15 vigorous
      intensityWeek: 110, // Monday 40 + Tuesday 30 + today 40
      intensityGoal: 150,
      rhr: 52,
      stress: 31,
      spo2: 96,
      respiration: 14,
      bb: 68,
      bbMin: 20,
      bbMax: 90,
      bbCharged: 60,
      bbDrained: 30,
      sleepScore: 84,
      sleepQualifier: "GOOD",
      sleepSeconds: 27000,
      hrv: 48,
      hrvWeekly: 50,
      hrvStatus: "BALANCED",
      syncedAt: "10:42",
      fetchedAt: NOW.getTime(),
    });
    // 199 valid samples, every 3rd one kept plus the last: never more than 96 points.
    expect(data.bbSeries.length).toBeLessThanOrEqual(96);
    expect(data.bbSeries.at(-1)).toEqual(bbValues.at(-1));
    expect(data.bbSeries.every(([, level]) => level != null)).toBe(true);
    expect(JSON.parse(store.get(TOKEN_ID)).exp).toBe(nowSeconds() + 86400);
  });

  it("asks Garmin for the week from Monday (or from yesterday on Mondays)", async () => {
    const { get, requests } = await run({ keychain: withKey, route: garmin() });
    await get("fetchData")();
    expect(requests.find((r) => r.url.includes("dailysummaries")).url).toContain(
      "startDate=2026-12-07&endDate=2026-12-09",
    );

    vi.setSystemTime(new Date(2026, 11, 7, 9, 0)); // a Monday
    await get("fetchData")();
    expect(requests.filter((r) => r.url.includes("dailysummaries")).at(-1).url).toContain(
      "startDate=2026-12-06&endDate=2026-12-07",
    );
  });

  it("falls back to yesterday's Body Battery and leaves optional metrics empty when they fail", async () => {
    const today = { calendarDate: "2026-12-09" };
    const { get } = await run({
      keychain: withKey,
      route: garmin({
        dailysummaries: () => ({ status: 200, body: JSON.stringify({ data: [summaries.data[1], today] }) }),
        dailySleep: () => ({ status: 500, body: "" }),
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
      hrv: null,
      syncedAt: null,
      bbSeries: [],
    });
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
    await expect(get("getToken")()).rejects.toThrow("Token HTTP 401: bad key");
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

  it("returns the error when there is nothing cached", async () => {
    const { get } = await run({ keychain: withKey, route: garmin({ dailysummaries: () => ({ status: 503 }) }) });
    expect(await get("loadData")()).toMatchObject({ data: null, stale: true });
  });
});

describe("widgets", () => {
  const families = ["small", "medium", "large", "accessoryCircular", "accessoryRectangular", "accessoryInline"];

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
    expect(texts).toContain("/usersummary-service/v2/dailysummaries HTTP 500");
  });

  it.each(families)("builds the %s activity widget", async (widgetFamily) => {
    const { script, texts } = await run({ keychain: withKey, widgetFamily, route: garmin() });
    expect(script.setWidget).toHaveBeenCalledOnce();
    expect(texts).not.toContainEqual(expect.stringContaining("Error"));
  });

  it("writes steps, active calories and daily intensity on the inline widget", async () => {
    const { texts } = await run({ keychain: withKey, widgetFamily: "accessoryInline", route: garmin() });
    expect(texts).toEqual(["👟7,6k 🔥320 ⏱40′"]);
  });

  it("shows daily intensity with the weekly total in the medium widget label", async () => {
    const { texts } = await run({ keychain: withKey, widgetFamily: "medium", route: garmin() });
    expect(texts).toContain("Intensidad (110/150 semana)");
    expect(texts).toContain("40");
    expect(texts).toContain("/21");

    const { texts: enTexts } = await run({
      language: "en",
      keychain: withKey,
      widgetFamily: "medium",
      widgetParameter: "min=30",
      route: garmin(),
    });
    expect(enTexts).toContain("Intensity (110/150 week)");
    expect(enTexts).toContain("/30");
  });

  it("shows daily intensity against the daily goal on the rectangular Lock Screen widget", async () => {
    const { texts } = await run({ keychain: withKey, widgetFamily: "accessoryRectangular", route: garmin() });
    expect(texts).toContain("40/21′");
  });

  it.each([...families, "extraLarge"])("builds the %s health widget", async (widgetFamily) => {
    const { script } = await run({ keychain: withKey, widgetFamily, widgetParameter: "salud", route: garmin() });
    expect(script.setWidget).toHaveBeenCalledOnce();
  });

  it.each([
    ["tema=color", "medium"],
    ["salud, tema=color", "large"],
    ["health, theme=black", "small"],
    ["theme=white", "large"],
  ])("builds a widget with %s (%s)", async (widgetParameter, widgetFamily) => {
    const { script } = await run({ keychain: withKey, widgetFamily, widgetParameter, route: garmin() });
    expect(script.setWidget).toHaveBeenCalledOnce();
  });

  it("writes Body Battery, sleep and HRV on the inline health widget", async () => {
    const { texts } = await run({
      keychain: withKey,
      widgetFamily: "accessoryInline",
      widgetParameter: "health",
      route: garmin(),
    });
    expect(texts).toEqual(["⚡68  ☾84  HRV 48"]);
  });

  it("builds every widget with stale and missing data", async () => {
    const { get } = await run({ keychain: withKey });
    const empty = { bbSeries: [] };
    for (const family of [...families, "extraLarge"]) {
      for (const health of [false, true]) expect(() => get("build")(family, empty, true, health)).not.toThrow();
    }
  });
});

describe("app menu", () => {
  it("asks for the key on first run and stores it", async () => {
    const { store, presented } = await run({ runsInWidget: false, alerts: [0, -1], alertText: "  new-key " });
    expect(presented[0].title).toBe("Clave de Garmin");
    expect(store.get(KEY_ID)).toBe("new-key");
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
    expect(texts).toContain("Error: /usersummary-service/v2/dailysummaries HTTP 500");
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
      expect(presented[1]).toMatchObject({ title: "Actualizado", message: "Instalada: 9.9.9 (antes: 2.4.0)" });
    });

    it("says when it is already up to date", async () => {
      const { presented } = await run({
        runsInWidget: false,
        keychain: withKey,
        alerts: [checkUpdate, 0],
        route: () => ({ status: 200, body: source("2.4.0") }),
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
