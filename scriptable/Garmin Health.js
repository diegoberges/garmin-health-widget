// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: teal; icon-glyph: sf:wand.and.stars;
// Garmin Health widget for Scriptable
// https://github.com/diegoberges/garmin-health-widget
//
// One script for every size: Home Screen (small, medium, large) and Lock Screen
// (circular, rectangular, inline). Reads the Garmin Connect Personal API directly;
// the API key is stored in the iOS Keychain through Scriptable, never in this file.
//
// Each Home Screen card shows a big figure, its status against your normal range and the last days.
// Widget parameter (long-press the widget → Edit Widget → Parameter), optional, words can be combined:
//   (nothing)          activity: steps, active calories and this week's intensity minutes
//   pasos|steps, calorias|calories, min|intensidad|intensity   small card for that activity metric
//   salud|health       Body Battery card; the large adds every body metric
//   metricas|metrics   several body metrics on one card
//   reposo|resting, hrv, sueno|sleep, battery, resp, spo2, estres|stress   small card for one body metric
//   kcal=600           daily active-calorie goal (Garmin has none; default 500)
//   tema=blanco|negro (or theme=white|black) fixed theme; without it the widget follows light or dark mode

const BASE = "https://personal.connectapi.garmin.com";
const TOKEN_PATH = "/personalapitoken-service/personal-api/personal-api-key/token";
const KEY_ID = "garmin_health_api_key";
const TOKEN_ID = "garmin_health_token";
const CACHE_FILE = "garmin-health-cache.json";
const REFRESH_MINUTES = 15;
const DEFAULT_KCAL_GOAL = 500;
const HISTORY_DAYS = 28; // days of daily summaries: the normal range comes from them
const CHART_DAYS = 14; // days drawn in the charts (and asked for sleep and HRV)
const VERSION = "3.6.1";
const SOURCE_URL =
  "https://raw.githubusercontent.com/diegoberges/garmin-health-widget/main/scriptable/Garmin%20Health.js";

// Themes: white and black, the same palette as the website. Colour means status (green = normal, amber = worth a
// look); the one accent, cobalt, marks the days with the goal met.
// Charts are drawn images: line, plot, bar (missed day), met (day with the goal met) and dot (inside the last point).
const THEMES = {
  white: {
    bg: ["#FFFFFF", "#F4F6F9"],
    ink: "#12161D",
    muted: 0.62,
    good: "#1F9D55",
    bad: "#D98A00",
    glyph: "#FFFFFF",
    line: "#12161D",
    plot: ["#12161D", 0.05],
    bar: "#D5DAE2",
    met: "#2F5BFF",
    dot: "#FFFFFF",
  },
  black: {
    bg: ["#1C212B", "#161A22"],
    ink: "#F3F5F8",
    muted: 0.6,
    good: "#3DDC84",
    bad: "#FFB224",
    glyph: "#0F131B",
    line: "#F3F5F8",
    plot: ["#FFFFFF", 0.06],
    bar: "#363D4A",
    met: "#6F8CFF",
    dot: "#161A22",
  },
};
// Drawn images cannot follow light/dark on their own. The automatic theme draws them in greys, the cobalt of a met
// goal and status colours, all of which read on both grounds; text and chips do follow the mode.
const AUTO_DRAWN = {
  line: "#8A94A6",
  plot: ["#8A94A6", 0.14],
  bar: ["#8A94A6", 0.38],
  met: "#4A72FF",
  dot: "#8A94A6",
  good: "#22A95C",
  bad: "#D48A00",
};
const THEME_NAMES = {
  blanco: "white",
  white: "white",
  claro: "white",
  light: "white",
  negro: "black",
  black: "black",
  oscuro: "black",
  dark: "black",
};

// ---------- Language (Spanish or English, from the iPhone's language) ----------

const LANG = String(Device.language() || "en")
  .toLowerCase()
  .startsWith("es")
  ? "es"
  : "en";
const T = {
  es: {
    keyTitle: "Clave de Garmin",
    keyMessage:
      "Pega tu Personal API Key (Garmin Connect web → Configuración → Personal API Key).\nSe guarda en el Keychain del iPhone.",
    save: "Guardar",
    cancel: "Cancelar",
    close: "Cerrar",
    steps: "Pasos",
    kcal: "Calorías",
    intensity: "Intensidad",
    intWeek: "Intensidad semana",
    floors: "Pisos",
    minutes: "Minutos",
    perWeek: "min/sem",
    stepsWord: "pasos",
    usual: "normal",
    today: "Hoy",
    metrics: "Métricas",
    bb: "Body Battery",
    sleep: "Sueño",
    rhr: "Reposo",
    hrv: "HRV",
    stress: "Estrés",
    resp: "Respiración",
    spo2: "Oxígeno",
    short: { rhr: "Reposo", hrv: "HRV", stress: "Estrés", resp: "Resp.", spo2: "SpO2", sleep: "Sueño" },
    normal: "Normal",
    low: ["Bajo", "Baja"],
    high: ["Alto", "Alta"],
    done: "Hecho",
    pctOf: (p, of) => `${p} % de ${of}`,
    noSync: "Sin sincronizar hoy",
    openGC: "Abre Garmin Connect",
    charge: (n) => `Carga +${n}`,
    drainedToday: (n) => `−${n} gastada hoy`,
    bbLevel: ["Muy baja", "Baja", "Media", "Alta"],
    days: ["L", "M", "X", "J", "V", "S", "D"],
    bpm: "lpm",
    rpm: "rpm",
    min: "min",
    decimal: ",",
    thousands: ".",
    sleepQual: { EXCELLENT: "Excelente", GOOD: "Bueno", FAIR: "Aceptable", POOR: "Malo" },
    retrying: "reintentando",
    usingCache: "Usando caché",
    updateFailed: "No se pudo actualizar",
    upToDate: "Ya tienes la última versión",
    updated: "Actualizado",
    installed: (r, v) => `Instalada: ${r} (antes: ${v})`,
    pMedium: "Vista previa: mediano",
    pSmall: "Vista previa: pequeño",
    pLarge: "Vista previa: grande",
    pCircular: "Vista previa: bloqueo circular",
    pRect: "Vista previa: bloqueo rectangular",
    pInline: "Vista previa: bloqueo en línea",
    pHealth: "Vista previa: salud (mediano)",
    viewData: "Ver datos (JSON)",
    cacheError: (e) => `Caché (error: ${e})`,
    currentData: "Datos actuales",
    changeKey: "Cambiar clave",
    checkUpdate: "Buscar actualización",
    openToSetKey: "Abre el script en Scriptable para poner tu clave.",
    keyRejected:
      "Garmin no acepta tu clave: ha caducado, se ha borrado o no se pegó entera. Ponla de nuevo o crea otra en Garmin Connect, y cámbiala en Scriptable → Cambiar clave.",
    keyRejectedShort: "Clave no válida",
    keySaved: "Clave guardada",
    keySavedMessage: (tail) =>
      `Acaba en «…${tail}». Si la que copiaste de Garmin Connect no acaba igual, no se pegó entera: vuelve a pegarla con Cambiar clave.`,
    loadFailed: (e) => `No se pudieron cargar tus datos de Garmin. Se reintenta en ${REFRESH_MINUTES} min. (${e})`,
  },
  en: {
    keyTitle: "Garmin key",
    keyMessage:
      "Paste your Personal API Key (Garmin Connect web → Settings → Personal API Key).\nIt is stored in the iPhone Keychain.",
    save: "Save",
    cancel: "Cancel",
    close: "Close",
    steps: "Steps",
    kcal: "Active cal",
    intensity: "Intensity",
    intWeek: "Weekly intensity",
    floors: "Floors",
    minutes: "Minutes",
    perWeek: "min/wk",
    stepsWord: "steps",
    usual: "normal",
    today: "Today",
    metrics: "Body Metrics",
    bb: "Body Battery",
    sleep: "Sleep",
    rhr: "Resting HR",
    hrv: "HRV",
    stress: "Stress",
    resp: "Resp. Rate",
    spo2: "Blood Oxygen",
    short: { rhr: "Resting", hrv: "HRV", stress: "Stress", resp: "Resp.", spo2: "SpO2", sleep: "Sleep" },
    normal: "Normal",
    low: ["Low", "Low"],
    high: ["High", "High"],
    done: "Done",
    pctOf: (p, of) => `${p}% of ${of}`,
    noSync: "Not synced today",
    openGC: "Open Garmin Connect",
    charge: (n) => `Charged +${n}`,
    drainedToday: (n) => `−${n} drained today`,
    bbLevel: ["Very low", "Low", "Medium", "High"],
    days: ["M", "T", "W", "T", "F", "S", "S"],
    bpm: "bpm",
    rpm: "br/min",
    min: "min",
    decimal: ".",
    thousands: ",",
    sleepQual: { EXCELLENT: "Excellent", GOOD: "Good", FAIR: "Fair", POOR: "Poor" },
    retrying: "retrying",
    usingCache: "Using cache",
    updateFailed: "Update failed",
    upToDate: "You already have the latest version",
    updated: "Updated",
    installed: (r, v) => `Installed: ${r} (was: ${v})`,
    pMedium: "Preview: medium",
    pSmall: "Preview: small",
    pLarge: "Preview: large",
    pCircular: "Preview: Lock Screen circular",
    pRect: "Preview: Lock Screen rectangular",
    pInline: "Preview: Lock Screen inline",
    pHealth: "Preview: health (medium)",
    viewData: "View data (JSON)",
    cacheError: (e) => `Cache (error: ${e})`,
    currentData: "Current data",
    changeKey: "Change key",
    checkUpdate: "Check for update",
    openToSetKey: "Open the script in Scriptable to add your key.",
    keyRejected:
      "Garmin doesn't accept your key: it expired, was deleted or wasn't pasted whole. Paste it again or create another in Garmin Connect, and add it in Scriptable → Change key.",
    keyRejectedShort: "Key not accepted",
    keySaved: "Key saved",
    keySavedMessage: (tail) =>
      `It ends in "…${tail}". If the one you copied from Garmin Connect doesn't end the same, it wasn't pasted whole: paste it again with Change key.`,
    loadFailed: (e) => `Couldn't load your Garmin data. It retries in ${REFRESH_MINUTES} min. (${e})`,
  },
}[LANG];

// ---------- Widget parameter ----------

// Words that choose what the widget shows, in Spanish (with or without accents) and English.
const VIEWS = {
  pasos: "steps",
  steps: "steps",
  calorias: "kcal",
  calorías: "kcal",
  calories: "kcal",
  min: "int",
  intensidad: "int",
  intensity: "int",
  salud: "health",
  health: "health",
  metricas: "metrics",
  métricas: "metrics",
  metrics: "metrics",
  reposo: "rhr",
  resting: "rhr",
  hrv: "hrv",
  sueno: "sleep",
  sueño: "sleep",
  sleep: "sleep",
  battery: "bb",
  bateria: "bb",
  batería: "bb",
  resp: "resp",
  respiracion: "resp",
  respiración: "resp",
  spo2: "spo2",
  oxigeno: "spo2",
  oxígeno: "spo2",
  oxygen: "spo2",
  estres: "stress",
  estrés: "stress",
  stress: "stress",
};
const ACTIVITY_VIEWS = new Set(["activity", "steps", "kcal", "int"]);

function parseParams(raw) {
  const p = { kcalGoal: DEFAULT_KCAL_GOAL, view: "activity", theme: "auto" };
  for (const token of String(raw || "")
    .toLowerCase()
    .split(/[\s,;]+/)
    .filter(Boolean)) {
    const m = /^kcal=(\d+)$/.exec(token);
    if (m) p.kcalGoal = Math.max(1, Number.parseInt(m[1], 10));
    if (VIEWS[token]) p.view = VIEWS[token];
    const th = /^(?:tema|theme)=(\w+)$/.exec(token);
    if (th && THEME_NAMES[th[1]]) p.theme = THEME_NAMES[th[1]];
  }
  return p;
}
const PARAMS = parseParams(args.widgetParameter);

// ---------- Theme colours ----------

const THEME = THEMES[PARAMS.theme] || null; // null: follow the iPhone's light or dark mode
const toColor = (v) => (Array.isArray(v) ? new Color(v[0], v[1]) : new Color(v));

/** A theme colour for text, chips and backgrounds; in the automatic theme it switches with light and dark mode. */
function themed(key, alpha = 1, index = null) {
  const pick = (t) => (index == null ? t[key] : t[key][index]);
  if (THEME) return new Color(pick(THEME), alpha);
  return Color.dynamic(new Color(pick(THEMES.white), alpha), new Color(pick(THEMES.black), alpha));
}
const ink = (alpha = 1) => themed("ink", alpha);
/** Secondary text: the ink at each theme's muted strength. */
function muted() {
  if (THEME) return new Color(THEME.ink, THEME.muted);
  const { white, black } = THEMES;
  return Color.dynamic(new Color(white.ink, white.muted), new Color(black.ink, black.muted));
}
/** A fixed colour for drawn images (charts). */
const drawn = (key) => toColor((THEME || AUTO_DRAWN)[key]);
const withAlpha = (c, a) => new Color(c.hex, a);

// ---------- Credentials ----------

async function askForKey() {
  const a = new Alert();
  a.title = T.keyTitle;
  a.message = T.keyMessage;
  a.addSecureTextField("API key", "");
  a.addAction(T.save);
  a.addCancelAction(T.cancel);
  if ((await a.present()) === -1) return null;
  const key = a.textFieldValue(0).trim();
  if (!key) return null;
  Keychain.set(KEY_ID, key);
  if (Keychain.contains(TOKEN_ID)) Keychain.remove(TOKEN_ID);
  // The field is secure, so show the end of what was saved: a key cut short on paste is caught here.
  const done = new Alert();
  done.title = T.keySaved;
  done.message = T.keySavedMessage(key.slice(-4));
  done.addAction("OK");
  await done.present();
  return key;
}

function jwtExp(token) {
  let p = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
  while (p.length % 4) p += "=";
  return JSON.parse(Data.fromBase64String(p).toRawString()).exp;
}

async function getToken(force = false) {
  const cached = Keychain.contains(TOKEN_ID) ? JSON.parse(Keychain.get(TOKEN_ID)) : null;
  const left = cached ? cached.exp * 1000 - Date.now() : 0;
  if (!force && left > 60 * 60 * 1000) return cached.token;
  try {
    return await newToken();
  } catch (e) {
    // Garmin's token endpoint is intermittently slow (504). Keep using a still-valid token.
    if (!force && left > 60 * 1000) {
      console.warn(`${e.message}; ${T.usingCache}`);
      return cached.token;
    }
    throw e;
  }
}

async function newToken() {
  // Explicit empty form body: a body-less POST may go out chunked, which Garmin rejects.
  const { status, text } = await send(BASE + TOKEN_PATH, {
    method: "POST",
    headers: {
      Accept: "*/*",
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `ApiKey ${Keychain.get(KEY_ID)}`,
    },
    body: "",
  });
  if (status === 401 || status === 403) {
    // The key expired, was revoked or was mistyped: retrying or painting the cache would hide it for good.
    console.warn(`Token HTTP ${status}: ${text.slice(0, 80)}`);
    throw Object.assign(new Error(T.keyRejected), { keyRejected: true });
  }
  if (status !== 200) throw new Error(`Token HTTP ${status}: ${text.slice(0, 80)}`);
  const token = text.trim();
  Keychain.set(TOKEN_ID, JSON.stringify({ token, exp: jwtExp(token) }));
  return token;
}

// One request with a timeout, retrying up to 3 attempts on 5xx (Garmin's gateway sometimes times out).
async function send(url, { method = "GET", headers = {}, body = null } = {}, attempt = 1) {
  const req = new Request(url);
  req.method = method;
  req.headers = headers;
  req.timeoutInterval = 20;
  if (body !== null) req.body = body;
  const text = await req.loadString();
  const status = req.response.statusCode;
  if (status >= 500 && attempt < 3) {
    console.warn(`${method} ${url.split("?")[0]} → ${status}, ${T.retrying}`);
    return send(url, { method, headers, body }, attempt + 1);
  }
  return { status, text };
}

async function api(path, retried = false) {
  const token = await getToken(retried);
  const { status, text } = await send(BASE + path, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
  });
  if (status === 401 && !retried) return api(path, true);
  if (status !== 200) throw new Error(`${path.split("?")[0]} HTTP ${status}`);
  return text ? JSON.parse(text) : null;
}

// ---------- Data ----------

function ymd(date) {
  const f = new DateFormatter();
  f.dateFormat = "yyyy-MM-dd";
  return f.string(date);
}

/** The last `n` calendar days ending today, oldest first (computed from noon, so a DST change never repeats a day). */
function lastDays(n, now = new Date()) {
  const noon = new Date(now);
  noon.setHours(12, 0, 0, 0);
  return Array.from({ length: n }, (_, i) => ymd(new Date(noon.getTime() - (n - 1 - i) * 86400000)));
}

const optional = (promise) =>
  promise.catch((e) => {
    console.warn(e.message);
    return null;
  });
const intensityOf = (d) => {
  const im = d.intensityMinutes || {};
  return (im.moderate || 0) + 2 * (im.vigorous || 0); // Garmin counts vigorous minutes double
};
const positive = (v) => (v != null && v >= 0 ? v : null); // Garmin uses negative values for "not enough data"

async function fetchData() {
  const now = new Date();
  const dates = lastDays(HISTORY_DAYS, now);
  const today = dates.at(-1);
  const chartStart = dates.at(-CHART_DAYS);
  const monday = lastDays(((now.getDay() + 6) % 7) + 1, now)[0];

  // Sequential on purpose: the first call obtains and caches the token, the rest reuse it.
  const summaries = await api(`/usersummary-service/v2/dailysummaries?startDate=${dates[0]}&endDate=${today}`);
  const sleeps = await optional(
    api(`/sleep-service/sleep/dailySleepSummariesByDate?startDate=${chartStart}&endDate=${today}`),
  );
  const hrvs = await optional(api(`/hrv-service/hrv/daily/${chartStart}/${today}`));
  const bbReport = await optional(
    api(`/wellness-service/wellness/bodyBattery/reports/daily?startDate=${today}&endDate=${today}&chunks=96`),
  );

  const days = summaries?.data || [];
  const byDate = new Map(days.map((d) => [d.calendarDate, d]));
  const sleepBy = new Map((Array.isArray(sleeps) ? sleeps : []).map((s) => [s.calendarDate, s]));
  const hrvBy = new Map((hrvs?.hrvSummaries || []).map((h) => [h.calendarDate, h]));
  // One value per day, oldest first, today last; null where Garmin has nothing.
  const series = (map, pick) => dates.map((dt) => (map.has(dt) ? (pick(map.get(dt)) ?? null) : null));

  const day = byDate.get(today) || {};
  // Most recent day with Body Battery (early in the morning it may still be yesterday).
  const bbDay = [...days].reverse().find((d) => d.bodyBattery && d.bodyBattery.latestValue != null) || day;
  const bb = bbDay.bodyBattery || {};
  const steps = day.movement?.steps || {};
  const sleepToday = sleepBy.get(today) || {};
  const sleepOverall = sleepToday.sleepScores?.overall || {};
  const hrvToday = hrvBy.get(today) || {};
  const baseline = hrvToday.baseline || {};
  const syncedAt = (day.wellnessChronology || bbDay.wellnessChronology)?.endTimestampLocal;

  // Body Battery series for today: [[timestamp, level], ...], downsampled to ≤ 96 points.
  const raw = (bbReport?.[0]?.bodyBatteryValuesArray || []).filter((v) => v?.[1] != null);
  const stride = Math.max(1, Math.ceil(raw.length / 96));
  const bbSeries = raw.filter((_, i) => i % stride === 0 || i === raw.length - 1);

  return {
    steps: steps.value ?? null,
    stepGoal: steps.goal ?? null,
    kcalActive: day.calories?.burnedActive ?? null,
    floors: day.movement?.floorsAscended?.value ?? null,
    floorGoal: day.movement?.floorsAscended?.goal ?? null,
    intensityToday: day.intensityMinutes ? intensityOf(day) : null,
    intensityWeek: days.filter((d) => d.calendarDate >= monday).reduce((s, d) => s + intensityOf(d), 0),
    intensityGoal: day.intensityMinutes?.goal ?? null,
    bb: bb.latestValue ?? null,
    bbCharged: bb.chargedValue ?? null,
    bbDrained: bb.drainedValue ?? null,
    bbSeries,
    sleepScore: sleepOverall.value ?? null,
    sleepQualifier: sleepOverall.qualifierKey ?? null,
    sleepSeconds: sleepToday.sleepTimeSeconds ?? null,
    hrvBand:
      baseline.balancedLow != null && baseline.balancedUpper != null
        ? [baseline.balancedLow, baseline.balancedUpper]
        : null,
    history: {
      steps: series(byDate, (d) => d.movement?.steps?.value),
      kcal: series(byDate, (d) => d.calories?.burnedActive),
      intensity: series(byDate, (d) => (d.intensityMinutes ? intensityOf(d) : null)),
      rhr: series(byDate, (d) => d.heartRate?.restingValue),
      stress: series(byDate, (d) => positive(d.stress?.avgLevel)),
      spo2: series(byDate, (d) => d.pulseOx?.avgValue),
      resp: series(byDate, (d) => d.respiration?.avgValue),
      bbCharged: series(byDate, (d) => d.bodyBattery?.chargedValue),
      sleep: series(sleepBy, (s) => s.sleepScores?.overall?.value),
      hrv: series(hrvBy, (h) => h.lastNightAvg),
    },
    syncedAt: syncedAt ? syncedAt.slice(11, 16) : null,
    fetchedAt: Date.now(),
  };
}

function cachePath() {
  const fm = FileManager.local();
  return fm.joinPath(fm.documentsDirectory(), CACHE_FILE);
}

async function loadData() {
  const fm = FileManager.local();
  try {
    const data = await fetchData();
    fm.writeString(cachePath(), JSON.stringify(data));
    return { data, stale: false, error: null };
  } catch (e) {
    if (e.keyRejected) return { data: null, stale: true, error: e.message, keyRejected: true };
    if (fm.fileExists(cachePath())) {
      return { data: JSON.parse(fm.readString(cachePath())), stale: true, error: e.message };
    }
    return { data: null, stale: true, error: e.message };
  }
}

// ---------- Formatting ----------

const dash = "—";
const fmt = (v) => (v == null ? dash : String(v));
const pct = (v, goal) => Math.round((v / goal) * 100);

function fmtInt(n) {
  if (n == null) return dash;
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, T.thousands);
}

const fmtDec = (n) => (n == null ? dash : n.toFixed(1).replace(".", T.decimal));

function fmtDuration(sec) {
  if (sec == null) return dash;
  const h = Math.floor(sec / 3600);
  const m = Math.round((sec % 3600) / 60);
  return `${h}h${String(m).padStart(2, "0")}`;
}

const bbLevel = (v) => (v == null ? dash : T.bbLevel[Math.min(3, Math.floor(v / 25))]);

// ---------- Normal range and status ----------

// Mean ± 1.5 standard deviations of the previous days, never narrower than a minimum per metric.
const MIN_HALF = { rhr: 2, stress: 5, resp: 0.5, spo2: 1, sleep: 5, bbCharged: 6 };
// The direction that is bad for each metric: colour says whether a deviation matters, the arrow says which way.
const BAD_DIR = { rhr: "high", hrv: "low", stress: "high", resp: "high", spo2: "low", sleep: "low", bbCharged: "low" };
// Spanish "bajo/alto" (masculine) or "baja/alta" (feminine), by the noun on the card.
const FEMININE = new Set(["hrv", "resp", "bbCharged"]);

function normalBand(series, key) {
  const past = (series || [])
    .slice(0, -1)
    .filter((v) => v != null)
    .slice(-HISTORY_DAYS);
  if (past.length < 5) return null;
  const mean = past.reduce((s, v) => s + v, 0) / past.length;
  const sd = Math.sqrt(past.reduce((s, v) => s + (v - mean) ** 2, 0) / past.length);
  const half = Math.max(1.5 * sd, MIN_HALF[key] ?? 0);
  return [mean - half, mean + half];
}

/** Status of a value against its band: { st: normal|low|high, tone: good|bad }, or null without data. */
function judge(v, band, key) {
  if (v == null || !band) return null;
  let st = "normal";
  if (v < band[0]) st = "low";
  else if (v > band[1]) st = "high";
  return { st, tone: st === "normal" || st !== BAD_DIR[key] ? "good" : "bad" };
}

function statusWord(st, key) {
  if (st === "normal") return T.normal;
  return T[st][FEMININE.has(key) ? 1 : 0];
}

const METRICS = {
  rhr: { symbol: "heart.fill", unit: () => T.bpm, format: fmtInt },
  hrv: { symbol: "waveform.path.ecg", unit: () => "ms", format: fmtInt },
  stress: { symbol: "gauge.with.dots.needle.33percent", unit: () => "", format: fmtInt },
  resp: { symbol: "lungs.fill", unit: () => T.rpm, format: fmtDec },
  spo2: { symbol: "drop.fill", unit: () => "%", format: fmtInt },
  sleep: {
    symbol: "moon.zzz.fill",
    unit: (d) => (d.sleepSeconds == null ? "" : fmtDuration(d.sleepSeconds)),
    format: fmtInt,
  },
};

/** One body metric ready to draw: today's value, its last days, normal band and status. */
function metricOf(d, key) {
  const def = METRICS[key];
  const series = d.history?.[key] || [];
  const v = series.at(-1) ?? null;
  const band = key === "hrv" && d.hrvBand ? d.hrvBand : normalBand(series, key);
  const m = { key, symbol: def.symbol, label: T[key], v, text: def.format(v), unit: def.unit(d), series, band };
  if (key === "sleep") {
    // Sleep: Garmin's own rating decides word and status on every size.
    const good = d.sleepQualifier === "EXCELLENT" || d.sleepQualifier === "GOOD";
    const judged = d.sleepQualifier ? { st: good ? "normal" : "low", tone: good ? "good" : "bad" } : null;
    return { ...m, ...judged, word: T.sleepQual[d.sleepQualifier] || null };
  }
  const judged = judge(v, band, key);
  return { ...m, ...judged, word: judged ? statusWord(judged.st, key) : null };
}

/** Last night's Body Battery charge against your normal nights. */
function chargeOf(d) {
  const series = d.history?.bbCharged || [];
  const judged = judge(d.bbCharged, normalBand(series, "bbCharged"), "bbCharged");
  return judged ? { ...judged, word: T.charge(d.bbCharged) } : null;
}

// ---------- Drawing ----------

function newCtx(w, h) {
  const ctx = new DrawContext();
  ctx.size = new Size(w, h);
  ctx.opaque = false;
  ctx.respectScreenScale = true;
  return ctx;
}

function fillRound(ctx, x, y, w, h, color, r = 1.5) {
  const p = new Path();
  p.addRoundedRect(new Rect(x, y, w, h), r, r);
  ctx.addPath(p);
  ctx.setFillColor(color);
  ctx.fillPath();
}

function strokeRound(ctx, x, y, w, h, color, r = 1.5) {
  const p = new Path();
  p.addRoundedRect(new Rect(x, y, w, h), r, r);
  ctx.addPath(p);
  ctx.setStrokeColor(color);
  ctx.setLineWidth(1);
  ctx.strokePath();
}

// The goal line: dashes of 3 points (Scriptable paths have no dash pattern).
function dashedLine(ctx, x1, x2, y) {
  const p = new Path();
  for (let x = x1; x < x2; x += 6) {
    p.move(new Point(x, y));
    p.addLine(new Point(Math.min(x + 3, x2), y));
  }
  ctx.addPath(p);
  ctx.setStrokeColor(withAlpha(drawn("line"), 0.5));
  ctx.setLineWidth(1);
  ctx.strokePath();
}

// The last point, ringed in its tone.
function ringDot(ctx, x, y, tone) {
  const r = new Rect(x - 3.6, y - 3.6, 7.2, 7.2);
  ctx.setFillColor(drawn("dot"));
  ctx.fillEllipse(r);
  ctx.setStrokeColor(drawn(tone));
  ctx.setLineWidth(2.2);
  ctx.strokeEllipse(r);
}

/** The last days as a line over the shaded normal band, the last point ringed in its status tone. */
function sparkImage(series, band, w, h, tone = "good") {
  const ctx = newCtx(w, h);
  fillRound(ctx, 0, 0, w, h, drawn("plot"), 5);
  const vals = (series || []).slice(-CHART_DAYS).filter((v) => v != null);
  if (!vals.length) return ctx.getImage();
  const lo = Math.min(...vals, ...(band ? [band[0]] : []));
  const hi = Math.max(...vals, ...(band ? [band[1]] : []));
  const pad = (hi - lo) * 0.45 || 1;
  const y = (v) => h - 3 - ((v - (lo - pad)) / (hi - lo + 2 * pad)) * (h - 6);
  const x = (i) => (vals.length === 1 ? w - 6 : 3 + (i / (vals.length - 1)) * (w - 9));
  if (band) fillRound(ctx, 0, y(band[1]), w, y(band[0]) - y(band[1]), withAlpha(drawn("good"), 0.22), 0);
  if (vals.length > 1) {
    const line = new Path();
    line.addLines(vals.map((v, i) => new Point(x(i), y(v))));
    ctx.addPath(line);
    ctx.setStrokeColor(withAlpha(drawn("line"), 0.85));
    ctx.setLineWidth(1.4);
    ctx.strokePath();
  }
  ringDot(ctx, x(vals.length - 1), y(vals.at(-1)), tone);
  return ctx.getImage();
}

// Geometry shared by the bar charts: n slots across w, values from 0 to max on a plot plotH high.
function barGrid(w, plotH, n, max) {
  const base = plotH - 3;
  const bw = (w - 6) / n;
  const y = (v) => base - (Math.min(v, max) / max) * (base - 3);
  return { base, bw, y, x: (i) => 3 + i * bw + bw * 0.16, width: bw * 0.68 };
}
const barColor = (v, goal) => (goal && v >= goal ? drawn("met") : drawn("bar"));

function drawBar(ctx, g, i, value, color) {
  const top = g.y(value);
  fillRound(ctx, g.x(i), top, g.width, Math.max(1.5, g.base - top), color);
}

// Today's bar: an outline as high as the goal, filled up to today's value (ink, or cobalt once met).
function drawTodaySlot(ctx, g, i, value, goal) {
  const top = goal ? g.y(goal) : 3;
  strokeRound(ctx, g.x(i) + 0.5, top + 0.5, g.width - 1, g.base - top - 1, withAlpha(drawn("line"), 0.55));
  if (value != null) drawBar(ctx, g, i, value, goal && value >= goal ? drawn("met") : drawn("line"));
}

/**
 * Daily bars with the goal line: days that met the goal in cobalt, the rest grey, today in its slot.
 * `labels` adds a row of weekday initials under the bars.
 */
function barsImage(series, goal, w, h, today, labels = null) {
  const ctx = newCtx(w, h);
  const n = series.length;
  const plotH = labels ? h - 15 : h;
  fillRound(ctx, 0, 0, w, plotH, drawn("plot"), 5);
  const past = series.slice(0, -1).map((v) => v ?? 0);
  const g = barGrid(w, plotH, n, Math.max(goal ? goal * 1.2 : 1, ...past, today ?? 0));
  for (const [i, v] of past.entries()) drawBar(ctx, g, i, v, barColor(v, goal));
  drawTodaySlot(ctx, g, n - 1, today, goal);
  if (goal) dashedLine(ctx, 3, w - 3, g.y(goal));
  if (labels) {
    ctx.setFont(Font.mediumSystemFont(11));
    ctx.setTextAlignedCenter();
    labels.forEach((l, i) => {
      ctx.setTextColor(withAlpha(drawn("line"), i === n - 1 ? 1 : 0.6));
      ctx.drawTextInRect(l, new Rect(3 + i * g.bw, h - 14, g.bw, 14));
    });
  }
  return ctx.getImage();
}

/** This week, Monday to Sunday: intensity minutes added up day by day against the weekly goal. */
function weekImage(d, w, h) {
  const ctx = newCtx(w, h);
  fillRound(ctx, 0, 0, w, h, drawn("plot"), 5);
  const daily = weekDaily(d);
  const goal = d.intensityGoal;
  const cum = [];
  let total = 0;
  for (const v of daily) {
    total += v ?? 0;
    cum.push(total);
  }
  if (daily.at(-1) == null) cum[cum.length - 1] = null; // today not synced yet
  const g = barGrid(w, h, 7, Math.max(goal ? goal * 1.15 : 1, total));
  const today = daily.length - 1;
  for (let i = 0; i < 7; i++) {
    if (i === today) drawTodaySlot(ctx, g, i, cum[i], goal);
    else if (i > today) fillRound(ctx, g.x(i), g.base - 1.5, g.width, 1.5, drawn("bar"), 0.75);
    else drawBar(ctx, g, i, cum[i], barColor(cum[i], goal));
  }
  if (goal) dashedLine(ctx, 3, w - 3, g.y(goal));
  return ctx.getImage();
}

/** A thin progress bar: neutral track, ink fill, cobalt once met. */
function progressImage(value, goal, w) {
  const ctx = newCtx(w, 5);
  fillRound(ctx, 0, 0, w, 5, drawn("bar"), 2.5);
  const p = value == null || !goal ? 0 : Math.min(1, value / goal);
  if (p > 0) fillRound(ctx, 0, 0, Math.max(5, p * w), 5, p >= 1 ? drawn("met") : drawn("line"), 2.5);
  return ctx.getImage();
}

/** Body Battery through the day (00:00 → 24:00), in neutral ink like every other line; `hours` adds the hour axis. */
function bbCurveImage(series, w, h, hours = false) {
  const ctx = newCtx(w, h);
  const plotH = hours ? h - 14 : h;
  fillRound(ctx, 0, 0, w, plotH, drawn("plot"), 5);
  if (hours) {
    ctx.setFont(Font.mediumSystemFont(10));
    ctx.setTextColor(withAlpha(drawn("line"), 0.8));
    ["0 h", "6", "12", "18", "24"].forEach((label, i) => {
      if (i === 0) ctx.setTextAlignedLeft();
      else if (i === 4) ctx.setTextAlignedRight();
      else ctx.setTextAlignedCenter();
      const x = Math.max(0, Math.min(w - 24, (i / 4) * w - 12));
      ctx.drawTextInRect(label, new Rect(x, h - 13, 24, 13));
    });
  }
  if (!series || series.length < 2) return ctx.getImage();
  const midnight = new Date();
  midnight.setHours(0, 0, 0, 0);
  const x = (ts) => Math.max(0, Math.min(w, ((ts - midnight.getTime()) / 86400000) * w));
  const y = (lvl) => plotH - 2 - (lvl / 100) * (plotH - 4);
  const pts = series.map(([ts, lvl]) => new Point(x(ts), y(lvl)));
  const area = new Path();
  area.move(new Point(pts[0].x, plotH));
  area.addLines(pts);
  area.addLine(new Point(pts.at(-1).x, plotH));
  area.closeSubpath();
  ctx.addPath(area);
  ctx.setFillColor(withAlpha(drawn("line"), 0.12));
  ctx.fillPath();
  const line = new Path();
  line.addLines(pts);
  ctx.addPath(line);
  ctx.setStrokeColor(withAlpha(drawn("line"), 0.85));
  ctx.setLineWidth(1.6);
  ctx.strokePath();
  const last = pts.at(-1);
  ctx.setFillColor(drawn("dot"));
  ctx.fillEllipse(new Rect(last.x - 3.6, last.y - 3.6, 7.2, 7.2));
  ctx.setStrokeColor(drawn("line"));
  ctx.setLineWidth(2.2);
  ctx.strokeEllipse(new Rect(last.x - 3.6, last.y - 3.6, 7.2, 7.2));
  return ctx.getImage();
}

// Stroke an arc (degrees, 0 = top, clockwise).
function strokeArc(ctx, cx, cy, r, fromDeg, toDeg, color, width) {
  const pts = [];
  for (let d = fromDeg; d <= toDeg + 0.01; d += 2) {
    const rad = ((d - 90) * Math.PI) / 180;
    pts.push(new Point(cx + r * Math.cos(rad), cy + r * Math.sin(rad)));
  }
  if (pts.length < 2) return;
  const path = new Path();
  path.addLines(pts);
  ctx.addPath(path);
  ctx.setStrokeColor(color);
  ctx.setLineWidth(width);
  ctx.strokePath();
}

/**
 * Lock Screen rings in white (iOS tints them), one inside the other, outer first; each with its symbol where it starts.
 * A ring with a goal fills up to `value` (0–1); a body metric shows its normal range as a band and today as a dot.
 */
function lockRingsImage(items, size, width, gap) {
  const ctx = newCtx(size, size);
  const c = size / 2;
  items.forEach((it, i) => {
    const r = c - width / 2 - 0.5 - i * (width + gap);
    strokeArc(ctx, c, c, r, 0, 360, new Color("#FFFFFF", 0.22), width);
    if (it.band) {
      strokeArc(ctx, c, c, r, it.band[0] * 360, it.band[1] * 360, new Color("#FFFFFF", 0.6), width);
      const a = ((it.at * 360 - 90) * Math.PI) / 180;
      const dot = width / 2 + 1.2;
      ctx.setFillColor(Color.white());
      ctx.fillEllipse(new Rect(c + r * Math.cos(a) - dot, c + r * Math.sin(a) - dot, 2 * dot, 2 * dot));
    } else if (it.value > 0.005) {
      strokeArc(ctx, c, c, r, 0, Math.max(4, 360 * Math.min(it.value, 1)), Color.white(), width);
    }
    const s = width - 0.6;
    ctx.drawImageInRect(symbolImage(it.symbol), new Rect(c - s / 2, c - r - s / 2, s, s));
  });
  return ctx.getImage();
}

/** Legend key: the same rings in miniature, with ring `index` solid and the rest faint. */
function ringKeyImage(index, count) {
  const ctx = newCtx(12, 12);
  for (let i = 0; i < count; i++) {
    const r = 6 - 0.65 - i * 1.9;
    strokeArc(ctx, 6, 6, r, 0, 360, i === index ? Color.white() : new Color("#FFFFFF", 0.3), 1.3);
  }
  return ctx.getImage();
}

// ---------- Widget building blocks ----------

const ratio = (v, goal) => (v == null || !goal ? 0 : v / goal);
/** Minutes of intensity of each day this week, Monday first; today last (null before today's first sync). */
const weekDaily = (d) => (d.history?.intensity || []).slice(-(((new Date().getDay() + 6) % 7) + 1));
/** Weekday initials of the last `n` days, today last. */
function dayInitials(n) {
  const dow = (new Date().getDay() + 6) % 7;
  return Array.from({ length: n }, (_, i) => T.days[(((dow - (n - 1 - i)) % 7) + 7) % 7]);
}

// Fallback in case a symbol does not exist on this iOS version
const symbolImage = (name) => (SFSymbol.named(name) || SFSymbol.named("circle.fill")).image;

function addSymbol(stack, name, size, color) {
  const img = stack.addImage(symbolImage(name));
  img.imageSize = new Size(size, size);
  if (color) img.tintColor = color;
  return img;
}

function addText(stack, text, font, color) {
  const t = stack.addText(text);
  t.font = font;
  if (color) t.textColor = color;
  t.lineLimit = 1;
  t.minimumScaleFactor = 0.7;
  return t;
}

/**
 * Medium widget width in points for this iPhone (Apple's widget sizes by screen). The cards are laid out for the
 * iPhone 15 Pro (medium 338 x 158 pt); on other phones every fixed size scales with it, so nothing eats into the padding.
 */
function mediumWidth(screen) {
  if (!screen) return 364;
  const w = Math.min(screen.width, screen.height);
  const h = Math.max(screen.width, screen.height);
  if (w >= 428) return 364;
  if (w >= 414) return h >= 896 ? 360 : 348;
  if (w >= 390) return 338;
  if (w >= 375) return h >= 812 ? 329 : 321;
  return w >= 360 ? 329 : 292;
}
const FIT = (mediumWidth(Device.screenSize?.()) - 28) / 310;
/** A width or height from the iPhone 15 Pro layout, scaled to this phone. */
const pt = (n) => Math.round(n * FIT);

function newCard(padding = [13, 13, 12, 13]) {
  const w = new ListWidget();
  const g = new LinearGradient();
  g.colors = [themed("bg", 1, 0), themed("bg", 1, 1)];
  g.locations = [0, 1];
  w.backgroundGradient = g;
  w.setPadding(...padding);
  return w;
}

/** Last sync time; ⚠︎ and amber when the widget is painting the cache. */
function addSync(stack, d, stale) {
  const text = `${stale ? "⚠︎ " : ""}${d.syncedAt || dash}`;
  addText(stack, text, stale ? Font.boldSystemFont(11) : Font.mediumSystemFont(11), stale ? themed("bad") : muted());
}

/** Header row: symbol, label and, on the right, the sync time. */
function addHeader(parent, symbol, label, d, stale, { sync = true, size = 12 } = {}) {
  const h = parent.addStack();
  h.centerAlignContent();
  if (symbol) {
    addSymbol(h, symbol, size - 1, muted());
    h.addSpacer(5);
  }
  addText(h, label, Font.semiboldSystemFont(size), muted());
  h.addSpacer();
  if (sync) addSync(h, d, stale);
  return h;
}

/** A big monospaced figure with a small unit; the thousands separator is set smaller so it does not take a full cell. */
function addFigure(parent, value, unit, size) {
  const row = parent.addStack();
  row.bottomAlignContent();
  const font = Font.boldMonospacedSystemFont(size);
  const text = typeof value === "number" ? fmtInt(value) : (value ?? dash);
  text.split(T.thousands).forEach((part, i) => {
    if (i) addText(row, T.thousands, Font.boldMonospacedSystemFont(size * 0.55), ink());
    addText(row, part, font, ink());
  });
  if (unit && value != null) {
    row.addSpacer(3);
    const u = row.addStack();
    u.setPadding(0, 0, Math.round(size * 0.1), 0); // stacks cannot align baselines: lift the unit by hand
    addText(u, unit, Font.mediumSystemFont(Math.max(11, Math.round(size * 0.42))), muted());
  }
  return row;
}

const MARKS = { normal: "checkmark", low: "arrow.down", high: "arrow.up" };

/** Status chip: a small square in the tone's colour with ✓ ↓ ↑, and an optional word. */
function addChip(parent, st, tone, text = "") {
  const c = parent.addStack();
  c.centerAlignContent();
  const box = c.addStack();
  box.size = new Size(11, 11);
  box.cornerRadius = 3;
  box.backgroundColor = themed(tone);
  box.centerAlignContent();
  box.addSpacer();
  addSymbol(box, MARKS[st], 7, themed("glyph"));
  box.addSpacer();
  if (text) {
    c.addSpacer(4);
    addText(c, text, Font.semiboldSystemFont(11.5), ink());
  }
  return c;
}

/** Under an activity figure: "76 % de 10.000" until the goal is met, then the "Done" chip. */
function addProgress(parent, value, goal, of = fmtInt(goal), size = 12) {
  if (value == null) {
    const s = parent.addStack();
    s.layoutVertically();
    addText(s, T.noSync, Font.systemFont(size), muted());
    addText(s, T.openGC, Font.systemFont(size), muted());
    return s;
  }
  if (goal && value >= goal) return addChip(parent, "normal", "good", T.done);
  return addText(parent, goal ? T.pctOf(pct(value, goal), of) : "", Font.systemFont(size), muted());
}

// ---------- Body metric widgets ----------

/** The status word with your normal range in figures: "Bajo · normal 47–53", or "Normal 47–53". Sleep keeps Garmin's word. */
function statusWithRange(m) {
  if (!m.band || m.key === "sleep") return m.word;
  const f = METRICS[m.key].format;
  const range = `${f(m.band[0])}–${f(m.band[1])}`;
  return m.st === "normal" ? `${m.word} ${range}` : `${m.word} · ${T.usual} ${range}`;
}

function buildSingle(d, stale, key) {
  const m = metricOf(d, key);
  const w = newCard();
  addHeader(w, m.symbol, m.label, d, stale);
  w.addSpacer(4);
  addFigure(w, m.text === dash ? null : m.text, m.unit, 30);
  w.addSpacer(4);
  if (m.st) addChip(w, m.st, m.tone, statusWithRange(m));
  w.addSpacer();
  w.addImage(sparkImage(m.series, m.band, pt(132), pt(51), m.tone));
  return w;
}

function buildBBSmall(d, stale) {
  const w = newCard();
  addHeader(w, "bolt.fill", T.bb, d, stale);
  w.addSpacer(4);
  addFigure(w, d.bb, "%", 30);
  w.addSpacer(4);
  const charge = chargeOf(d);
  if (charge) addChip(w, charge.st, charge.tone, charge.word);
  w.addSpacer();
  w.addImage(bbCurveImage(d.bbSeries, pt(132), pt(51)));
  return w;
}

// Figure, level, last night's charge and what has been drained today.
function addBBHero(w, d) {
  const row = w.addStack();
  row.centerAlignContent();
  addFigure(row, d.bb, "%", 44);
  row.addSpacer(14);
  const side = row.addStack();
  side.layoutVertically();
  side.spacing = 3;
  addText(side, bbLevel(d.bb), Font.semiboldSystemFont(13), ink());
  const charge = chargeOf(d);
  if (charge) addChip(side, charge.st, charge.tone, charge.word);
  if (d.bbDrained != null) addText(side, T.drainedToday(d.bbDrained), Font.systemFont(12), muted());
  row.addSpacer();
}

function buildBBMedium(d, stale) {
  const w = newCard([13, 14, 12, 14]);
  addHeader(w, "bolt.fill", T.bb, d, stale);
  w.addSpacer(6);
  const body = w.addStack();
  body.topAlignContent();
  const side = body.addStack();
  side.layoutVertically();
  side.size = new Size(pt(116), 0);
  side.spacing = 4;
  addFigure(side, d.bb, "%", 40);
  addText(side, bbLevel(d.bb), Font.semiboldSystemFont(13), ink());
  const charge = chargeOf(d);
  if (charge) addChip(side, charge.st, charge.tone, charge.word);
  if (d.bbDrained != null) addText(side, T.drainedToday(d.bbDrained), Font.systemFont(12), muted());
  side.addSpacer();
  body.addSpacer(pt(13));
  body.addImage(bbCurveImage(d.bbSeries, pt(181), pt(101), true));
  return w;
}

function buildHealthLarge(d, stale) {
  const w = newCard([13, 14, 12, 14]);
  addHeader(w, "bolt.fill", T.bb, d, stale);
  w.addSpacer(4);
  addBBHero(w, d);
  w.addSpacer(8);
  w.addImage(bbCurveImage(d.bbSeries, pt(310), 40));
  w.addSpacer();
  for (const key of ["sleep", "hrv", "rhr", "stress", "resp", "spo2"]) {
    const m = metricOf(d, key);
    const r = w.addStack();
    r.size = new Size(pt(310), 32);
    r.centerAlignContent();
    addSymbol(r, m.symbol, 12, muted());
    r.addSpacer(8);
    addText(r, m.label, Font.systemFont(12.5), ink());
    r.addSpacer();
    addText(r, m.text, Font.boldMonospacedSystemFont(16), ink());
    r.addSpacer(8);
    const chip = r.addStack();
    chip.size = new Size(pt(79), 0);
    if (m.st) addChip(chip, m.st, m.tone, m.word);
    chip.addSpacer();
    r.addImage(sparkImage(m.series.slice(-7), m.band, pt(57), 24, m.tone));
  }
  return w;
}

function buildMetricsMedium(d, stale) {
  const w = newCard([13, 14, 12, 14]);
  addHeader(w, null, T.metrics, d, stale);
  w.addSpacer(6);
  const row = w.addStack();
  row.spacing = pt(7);
  for (const key of ["rhr", "hrv", "resp", "spo2", "stress"]) {
    const m = metricOf(d, key);
    const col = row.addStack();
    col.layoutVertically();
    col.centerAlignContent();
    col.size = new Size(pt(55), 0);
    const name = col.addStack();
    name.centerAlignContent();
    addSymbol(name, m.symbol, 11, muted());
    name.addSpacer(3);
    addText(name, T.short[key], Font.semiboldSystemFont(11), muted());
    col.addSpacer(2);
    const value = col.addStack();
    value.centerAlignContent();
    addText(value, m.text, Font.boldMonospacedSystemFont(18), ink());
    if (m.st && m.st !== "normal") {
      value.addSpacer(3);
      addChip(value, m.st, m.tone);
    }
    addText(col, m.unit || " ", Font.systemFont(11), muted());
    col.addSpacer();
    col.addImage(sparkImage(m.series.slice(-7), m.band, pt(54), pt(59), m.tone));
  }
  return w;
}

function buildMetricsSmall(d, stale) {
  const w = newCard();
  addHeader(w, null, T.metrics, d, stale);
  w.addSpacer();
  for (const key of ["hrv", "rhr", "sleep", "stress"]) {
    const m = metricOf(d, key);
    const r = w.addStack();
    r.size = new Size(pt(132), 28);
    r.centerAlignContent();
    addSymbol(r, m.symbol, 12, muted());
    r.addSpacer(6);
    addText(r, T.short[key], Font.semiboldSystemFont(12), muted());
    r.addSpacer();
    addText(r, m.text, Font.boldMonospacedSystemFont(17), ink());
    if (m.st) {
      r.addSpacer(6);
      addChip(r, m.st, m.tone);
    }
  }
  return w;
}

// ---------- Activity widgets (default) ----------

const ACTIVITY = {
  steps: (d) => ({
    symbol: "figure.walk",
    label: T.steps,
    value: d.steps,
    goal: d.stepGoal,
    unit: "",
    series: d.history?.steps,
  }),
  kcal: (d) => ({
    symbol: "flame.fill",
    label: T.kcal,
    value: d.kcalActive,
    goal: PARAMS.kcalGoal,
    unit: "kcal",
    series: d.history?.kcal,
  }),
};
const activitySynced = (d) => d.steps != null;

function buildActivitySmall(d, stale, kind = "steps") {
  const w = newCard();
  if (kind === "int") {
    const synced = activitySynced(d);
    addHeader(w, "bolt.fill", T.intensity, d, stale, { sync: synced });
    w.addSpacer(4);
    addFigure(w, d.intensityWeek, T.min, 30);
    w.addSpacer(4);
    if (d.intensityGoal && d.intensityWeek < d.intensityGoal) {
      addText(
        w,
        T.pctOf(pct(d.intensityWeek, d.intensityGoal), `${fmtInt(d.intensityGoal)} ${T.perWeek}`),
        Font.systemFont(12),
        muted(),
      );
    } else addProgress(w, d.intensityWeek, d.intensityGoal);
    w.addSpacer();
    w.addImage(weekImage(d, pt(132), pt(51)));
    return w;
  }
  const a = ACTIVITY[kind](d);
  addHeader(w, a.symbol, a.label, d, stale, { sync: activitySynced(d) });
  w.addSpacer(4);
  addFigure(w, a.value, a.unit, 30);
  w.addSpacer(4);
  addProgress(w, a.value, a.goal);
  w.addSpacer();
  w.addImage(barsImage(lastN(a.series, 7), a.goal, pt(132), pt(51), a.value));
  return w;
}

const lastN = (series, n) => {
  const s = (series || []).slice(-n);
  return s.length ? s : [null];
};

// The two secondary activity figures: active calories today and intensity minutes this week.
const kcalItem = (d) => ({
  symbol: "flame.fill",
  label: T.kcal,
  value: d.kcalActive,
  goal: PARAMS.kcalGoal,
  unit: "kcal",
  of: fmtInt(PARAMS.kcalGoal),
  extra: null,
});
const weekItem = (d) => ({
  symbol: "bolt.fill",
  label: T.intWeek,
  value: d.intensityWeek,
  goal: d.intensityGoal,
  unit: T.min,
  of: `${fmtInt(d.intensityGoal)} ${T.perWeek}`,
  extra: `${T.today} ${fmt(d.intensityToday)} ${T.min}`,
});

// Medium: header, figure with % (or "Done") on the right, and a thin progress bar.
function addActivityRow(parent, item, { d, stale, sync }) {
  const s = parent.addStack();
  s.layoutVertically();
  s.spacing = 3;
  addHeader(s, item.symbol, item.label, d, stale, { sync, size: 11.5 });
  const line = s.addStack();
  line.bottomAlignContent();
  addFigure(line, item.value, item.unit, 20);
  line.addSpacer();
  const { value, goal } = item;
  if (value != null && goal && value >= goal) addChip(line, "normal", "good", T.done);
  else if (value != null && goal) addText(line, T.pctOf(pct(value, goal), fmtInt(goal)), Font.systemFont(11), muted());
  s.addImage(progressImage(value, goal, pt(137)));
  if (item.extra) addText(s, item.extra, Font.systemFont(11), muted());
}

// Large: header, figure, % line and a progress bar as wide as half the card.
function addActivityHalf(parent, item, d, stale) {
  const s = parent.addStack();
  s.layoutVertically();
  s.spacing = 4;
  s.size = new Size(pt(149), 0);
  addHeader(s, item.symbol, item.label, d, stale, { sync: false, size: 11.5 });
  addFigure(s, item.value, item.unit, 24);
  addProgress(s, item.value, item.goal, item.of);
  s.addImage(progressImage(item.value, item.goal, pt(149)));
  addText(s, item.extra || " ", Font.systemFont(11), muted());
}

function buildActivityMedium(d, stale) {
  const w = newCard([13, 14, 12, 14]);
  const row = w.addStack();
  row.spacing = pt(15);
  const left = row.addStack();
  left.layoutVertically();
  left.size = new Size(pt(158), 0);
  addHeader(left, "figure.walk", T.steps, d, stale, { sync: false });
  left.addSpacer(3);
  addFigure(left, d.steps, "", 30);
  left.addSpacer(3);
  addProgress(left, d.steps, d.stepGoal);
  left.addSpacer();
  left.addImage(barsImage(lastN(d.history?.steps, 7), d.stepGoal, pt(158), pt(61), d.steps));
  const right = row.addStack();
  right.layoutVertically();
  right.spacing = 10;
  addActivityRow(right, kcalItem(d), { d, stale, sync: activitySynced(d) });
  addActivityRow(right, weekItem(d), { d, stale, sync: false });
  return w;
}

function buildActivityLarge(d, stale) {
  const w = newCard([13, 14, 12, 14]);
  addHeader(w, "figure.walk", T.steps, d, stale, { sync: activitySynced(d) });
  w.addSpacer(2);
  const hero = w.addStack();
  hero.bottomAlignContent();
  addFigure(hero, d.steps, "", 40);
  hero.addSpacer(10);
  addProgress(hero, d.steps, d.stepGoal);
  w.addSpacer(6);
  w.addImage(
    barsImage(lastN(d.history?.steps, CHART_DAYS), d.stepGoal, pt(310), pt(150), d.steps, dayInitials(CHART_DAYS)),
  );
  w.addSpacer();
  const halves = w.addStack();
  halves.spacing = pt(12);
  addActivityHalf(halves, kcalItem(d), d, stale);
  addActivityHalf(halves, weekItem(d), d, stale);
  return w;
}

// ---------- Lock Screen ----------

const activityLine = (d) =>
  activitySynced(d) ? `${fmtInt(d.steps)} · ${fmt(d.kcalActive)} kcal · ${fmt(d.intensityToday)} ${T.min}` : T.noSync;

function buildInline(d, health) {
  const w = new ListWidget();
  const m = (key) => metricOf(d, key);
  const text =
    health && !activitySynced(d)
      ? `BB ${fmt(d.bb)} · HRV ${m("hrv").text} · ${m("rhr").text} ${T.bpm}`
      : activityLine(d);
  w.addText(text);
  return w;
}

const dim = () => new Color("#FFFFFF", 0.75);

/** A body metric as a ring: its normal range is the middle third, and the dot is today on that scale. */
function metricRing(m) {
  const ring = { symbol: m.symbol, label: T.short[m.key], text: m.text, st: m.st };
  if (!m.band || m.v == null) return { ...ring, value: 0 };
  const span = m.band[1] - m.band[0] || 1;
  const at = (m.v - (m.band[0] - span)) / (3 * span);
  return { ...ring, band: [1 / 3, 2 / 3], at: Math.max(0, Math.min(1, at)) };
}

/**
 * The Lock Screen rings, outer first: steps, calories and floors climbed; with the "min" view calories, today's
 * intensity minutes (against a seventh of the weekly goal) and steps; with health sleep, HRV and resting HR.
 */
function lockRings(d, health, view) {
  if (health) return ["sleep", "hrv", "rhr"].map((key) => metricRing(metricOf(d, key)));
  const steps = { symbol: "figure.walk", label: T.steps, text: fmtInt(d.steps), value: ratio(d.steps, d.stepGoal) };
  const kcal = {
    symbol: "flame.fill",
    label: "kcal",
    text: fmt(d.kcalActive),
    value: ratio(d.kcalActive, PARAMS.kcalGoal),
  };
  if (view === "int") {
    const goal = d.intensityGoal ? d.intensityGoal / 7 : null;
    const minutes = {
      symbol: "bolt.fill",
      label: T.minutes,
      text: fmt(d.intensityToday),
      value: ratio(d.intensityToday, goal),
    };
    return [kcal, minutes, steps];
  }
  return [
    steps,
    kcal,
    { symbol: "figure.stairs", label: T.floors, text: fmt(d.floors), value: ratio(d.floors, d.floorGoal) },
  ];
}

/** Circular Lock Screen widget: the three rings, each with its symbol. */
function buildLockCircle(d, health, view) {
  const w = new ListWidget();
  w.addAccessoryWidgetBackground = true;
  const row = w.addStack();
  row.addSpacer();
  row.addImage(lockRingsImage(lockRings(d, health, view), 64, 8.5, 1.5));
  row.addSpacer();
  return w;
}

const STATUS_SYMBOLS = { normal: "checkmark.square.fill", low: "arrow.down.square.fill", high: "arrow.up.square.fill" };

/** Rectangular Lock Screen widget: the rings and, beside them, a legend that names each ring and gives its figure. */
function buildLockLegend(d, health, view) {
  const w = new ListWidget();
  if (!health && !activitySynced(d)) {
    addSymbol(w, "figure.walk", 12);
    addText(w, T.noSync, Font.semiboldSystemFont(13));
    addText(w, T.openGC, Font.systemFont(12), dim());
    return w;
  }
  const rings = lockRings(d, health, view);
  const row = w.addStack();
  row.centerAlignContent();
  row.addImage(lockRingsImage(rings, 64, 8, 1.6));
  row.addSpacer(8);
  const legend = row.addStack();
  legend.layoutVertically();
  legend.spacing = 4;
  rings.forEach((ring, i) => {
    const r = legend.addStack();
    r.centerAlignContent();
    r.addImage(ringKeyImage(i, rings.length)).imageSize = new Size(11, 11);
    r.addSpacer(5);
    addText(r, ring.label, Font.systemFont(11.5), dim());
    r.addSpacer();
    addText(r, ring.text, Font.boldMonospacedSystemFont(12.5));
    if (!health) return;
    r.addSpacer(4);
    if (ring.st) addSymbol(r, STATUS_SYMBOLS[ring.st], 11);
    else r.addSpacer(11);
  });
  return w;
}

/** A card with a message; the Lock Screen gets `short` when given, as it fits only a few words. */
function buildMessage(message, short = message) {
  const accessory = (config.widgetFamily || "").startsWith("accessory");
  const w = accessory ? new ListWidget() : newCard();
  addText(w, accessory ? "Garmin ⚠︎" : "Garmin Health", Font.boldSystemFont(13), accessory ? Color.white() : ink());
  const t = w.addText(accessory ? short : message);
  t.font = Font.systemFont(11);
  t.textColor = accessory ? new Color("#FFFFFF", 0.7) : ink(0.7);
  return w;
}

// Home Screen cards with a body-metric view: small and medium per view, one large for all of them.
function buildHealthCard(family, d, stale, view) {
  const metricView = view === "metrics" || METRICS[view];
  if (family === "small") {
    if (view === "metrics") return buildMetricsSmall(d, stale);
    return METRICS[view] ? buildSingle(d, stale, view) : buildBBSmall(d, stale);
  }
  return metricView ? buildMetricsMedium(d, stale) : buildBBMedium(d, stale);
}

// Activity cards and Lock Screen widgets, by family: [activity view, health view].
const BUILDERS = {
  accessoryInline: [(d) => buildInline(d, false), (d) => buildInline(d, true)],
  accessoryCircular: [(d, _, view) => buildLockCircle(d, false, view), (d) => buildLockCircle(d, true)],
  accessoryRectangular: [(d, _, view) => buildLockLegend(d, false, view), (d) => buildLockLegend(d, true)],
  large: [buildActivityLarge, buildHealthLarge],
  extraLarge: [buildActivityLarge, buildHealthLarge],
};

/** Picks the card for a widget size and the parameter's view. */
function build(family, d, stale, view = PARAMS.view) {
  const health = !ACTIVITY_VIEWS.has(view);
  if (BUILDERS[family]) return BUILDERS[family][health ? 1 : 0](d, stale, view);
  if (health) return buildHealthCard(family, d, stale, view);
  if (family !== "small") return buildActivityMedium(d, stale);
  const kind = view === "activity" ? "steps" : view;
  return buildActivitySmall(d, stale, kind);
}

// ---------- Self-update ----------

async function updateScript() {
  const req = new Request(SOURCE_URL);
  const code = await req.loadString();
  const a = new Alert();
  if (req.response.statusCode !== 200 || !code.includes("Garmin Health widget")) {
    a.title = T.updateFailed;
    a.message = `HTTP ${req.response.statusCode}`;
  } else {
    const remote = (code.match(/const VERSION = "([^"]+)"/) || [])[1] || "?";
    const fileName = `${Script.name()}.js`;
    let fm = FileManager.local();
    try {
      const icloud = FileManager.iCloud();
      if (icloud.fileExists(icloud.joinPath(icloud.documentsDirectory(), fileName))) fm = icloud;
    } catch {
      // iCloud disabled for Scriptable: scripts live in local storage
    }
    fm.writeString(fm.joinPath(fm.documentsDirectory(), fileName), code);
    a.title = remote === VERSION ? T.upToDate : T.updated;
    a.message = T.installed(remote, VERSION);
  }
  a.addAction("OK");
  await a.present();
}

// ---------- Main ----------

async function preview(family, view = PARAMS.view) {
  const { data, stale, error, keyRejected } = await loadData();
  if (keyRejected) {
    // Straight to the fix: the same alert offers to change the key.
    const a = new Alert();
    a.title = T.keyRejectedShort;
    a.message = error;
    a.addAction(T.changeKey);
    a.addCancelAction(T.close);
    if ((await a.present()) === 0) await askForKey();
    return;
  }
  if (!data) return buildMessage(T.loadFailed(error)).presentMedium();
  if (error) console.warn(`${T.usingCache}: ${error}`);
  const w = build(family, data, stale, view);
  const present = {
    small: () => w.presentSmall(),
    medium: () => w.presentMedium(),
    large: () => w.presentLarge(),
    accessoryCircular: () => w.presentAccessoryCircular?.(),
    accessoryRectangular: () => w.presentAccessoryRectangular?.(),
    accessoryInline: () => w.presentAccessoryInline?.(),
  }[family];
  await present();
}

async function runInApp() {
  if (!Keychain.contains(KEY_ID) && !(await askForKey())) return;
  const options = [
    [T.pMedium, () => preview("medium")],
    [T.pSmall, () => preview("small")],
    [T.pLarge, () => preview("large")],
    [T.pCircular, () => preview("accessoryCircular")],
    [T.pRect, () => preview("accessoryRectangular")],
    [T.pInline, () => preview("accessoryInline")],
    [T.pHealth, () => preview("medium", "health")],
    [
      T.viewData,
      async () => {
        const { data, error } = await loadData();
        const shown = data
          ? { ...data, bbSeries: `${(data.bbSeries || []).length} points`, history: `${HISTORY_DAYS} days` }
          : data;
        const a = new Alert();
        a.title = error ? T.cacheError(error) : T.currentData;
        a.message = JSON.stringify(shown, null, 1);
        a.addAction("OK");
        await a.present();
      },
    ],
    [T.changeKey, () => askForKey()],
    [T.checkUpdate, () => updateScript()],
  ];
  const a = new Alert();
  a.title = "Garmin Health";
  a.message = `v${VERSION}`;
  for (const [label] of options) a.addAction(label);
  a.addCancelAction(T.close);
  const i = await a.present();
  if (i >= 0) await options[i][1]();
}

async function runInWidget() {
  let widget;
  if (!Keychain.contains(KEY_ID)) {
    widget = buildMessage(T.openToSetKey);
  } else {
    const { data, stale, error, keyRejected } = await loadData();
    if (data) widget = build(config.widgetFamily, data, stale);
    else if (keyRejected) widget = buildMessage(error, T.keyRejectedShort);
    else widget = buildMessage(T.loadFailed(error));
  }
  widget.refreshAfterDate = new Date(Date.now() + REFRESH_MINUTES * 60 * 1000);
  Script.setWidget(widget);
}

if (config.runsInWidget) {
  await runInWidget();
} else {
  await runInApp();
}
Script.complete();
