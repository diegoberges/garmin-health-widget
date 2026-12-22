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
// Each Home Screen card is a tank that fills up to today's goal, and turns solid cobalt once it is met. For a body
// metric, the green zone is your normal range and the line is today.
// Widget parameter (long-press the widget → Edit Widget → Parameter), optional, words can be combined:
//   (nothing)          activity: steps, active calories and today's intensity minutes
//   pasos|steps, calorias|calories, min|intensidad|intensity   small card for that activity metric
//   salud|health       Body Battery card; the large sums up every body metric in a sentence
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
const RECENT_DAYS = 14; // days asked for sleep and HRV
const VERSION = "4.0.0";
const SOURCE_URL =
  "https://raw.githubusercontent.com/diegoberges/garmin-health-widget/main/scriptable/Garmin%20Health.js";

// Themes: white and black, the same palette as the website. Colour means status (green = normal, amber = worth a
// look); the one accent, cobalt, is what fills the tanks: a tint up to today's level, solid once the goal is met.
// Drawn in images: fill (the tint), solid (goal met), met (the tick at the surface), gap (between tanks), plot (an
// empty gauge or day) and dot (inside the last point). bar: rules between rows.
const THEMES = {
  white: {
    bg: ["#FFFFFF", "#F4F6F9"],
    ink: "#12161D",
    muted: 0.62,
    good: "#1F9D55",
    bad: "#D98A00",
    glyph: "#FFFFFF",
    plot: ["#12161D", 0.05],
    bar: "#D5DAE2",
    met: "#2F5BFF",
    fill: ["#2F5BFF", 0.24],
    solid: "#2F5BFF",
    gap: "#EEF0F4",
    dot: "#FFFFFF",
  },
  black: {
    bg: ["#1C212B", "#161A22"],
    ink: "#F3F5F8",
    muted: 0.6,
    good: "#3DDC84",
    bad: "#FFB224",
    glyph: "#0F131B",
    plot: ["#FFFFFF", 0.06],
    bar: "#363D4A",
    met: "#6F8CFF",
    fill: ["#6F8CFF", 0.32],
    solid: "#3F63F0",
    gap: "#0B0D12",
    dot: "#161A22",
  },
};
// Drawn images cannot follow light/dark on their own. The automatic theme draws them in greys, the cobalt of the
// tanks and status colours, all of which read on both grounds; text and chips do follow the mode.
const AUTO_DRAWN = {
  plot: ["#8A94A6", 0.14],
  met: "#4A72FF",
  fill: ["#4A72FF", 0.28],
  solid: "#2F5BFF",
  gap: ["#8A94A6", 0.3],
  dot: "#FFFFFF",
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
    usual: "normal",
    minToday: "Min. hoy",
    weekOf: (n, of) => `Semana ${n} de ${of}`,
    stepsWeek: "Pasos, últimos 7 días",
    doneOf: (n, of) => `${n} de ${of} hechos`,
    health: "Salud",
    // The large health card's sentence, one text per line.
    nightAndBattery: (sleep, bb) => {
      const night = { EXCELLENT: "Gran noche", GOOD: "Buena noche", FAIR: "Noche regular", POOR: "Mala noche" }[sleep];
      if (bb == null) return night ? [`${night}.`] : [];
      return night ? [`${night} y ${bb} %`, "de batería."] : [`${bb} % de batería.`];
    },
    watch: (keys) => {
      const names = {
        hrv: "a la HRV",
        rhr: "al pulso",
        stress: "al estrés",
        resp: "a la respiración",
        spo2: "al oxígeno",
      };
      return keys.length > 2 ? `Ojo a ${keys.length} métricas.` : `Ojo ${keys.map((k) => names[k]).join(" y ")}.`;
    },
    restFine: "Lo demás, bien.",
    noHealth: "Sin datos de hoy.",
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
    usual: "normal",
    minToday: "Min. today",
    weekOf: (n, of) => `Week ${n} of ${of}`,
    stepsWeek: "Steps, last 7 days",
    doneOf: (n, of) => `${n} of ${of} done`,
    health: "Health",
    nightAndBattery: (sleep, bb) => {
      const night = {
        EXCELLENT: "You slept great.",
        GOOD: "You slept well.",
        FAIR: "You slept so-so.",
        POOR: "You slept badly.",
      }[sleep];
      return [night, bb == null ? null : `Body Battery ${bb}%.`].filter(Boolean);
    },
    watch: (keys) => {
      const names = { hrv: "HRV", rhr: "heart rate", stress: "stress", resp: "breathing", spo2: "oxygen" };
      return keys.length > 2
        ? `Watch ${keys.length} metrics.`
        : `Watch your ${keys.map((k) => names[k]).join(" and ")}.`;
    },
    restFine: "The rest is fine.",
    noHealth: "No data today.",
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
  const recentStart = dates.at(-RECENT_DAYS);
  const monday = lastDays(((now.getDay() + 6) % 7) + 1, now)[0];

  // Sequential on purpose: the first call obtains and caches the token, the rest reuse it.
  const summaries = await api(`/usersummary-service/v2/dailysummaries?startDate=${dates[0]}&endDate=${today}`);
  const sleeps = await optional(
    api(`/sleep-service/sleep/dailySleepSummariesByDate?startDate=${recentStart}&endDate=${today}`),
  );
  const hrvs = await optional(api(`/hrv-service/hrv/daily/${recentStart}/${today}`));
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
    // Before today's first sync the goal is the last known one: the previous days still need it.
    stepGoal: steps.goal ?? [...days].reverse().find((d) => d.movement?.steps?.goal)?.movement.steps.goal ?? null,
    kcalActive: day.calories?.burnedActive ?? null,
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

function fillBox(ctx, x, y, w, h, color) {
  ctx.setFillColor(color);
  ctx.fillRect(new Rect(x, y, w, h));
}

function fillRound(ctx, x, y, w, h, color, r) {
  const p = new Path();
  p.addRoundedRect(new Rect(x, y, w, h), r, r);
  ctx.addPath(p);
  ctx.setFillColor(color);
  ctx.fillPath();
}

function fillPolygon(ctx, points, color) {
  const p = new Path();
  p.addLines(points);
  p.closeSubpath();
  ctx.addPath(p);
  ctx.setFillColor(color);
  ctx.fillPath();
}

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ratio = (v, goal) => (v == null || !goal ? 0 : v / goal);
const isMet = (v, goal) => v != null && Boolean(goal) && v >= goal;

/**
 * One tank: a tint as high as `level` (0–1) with a short tick at the surface, or solid cobalt once the goal is met.
 * No line across: figures sit on top, and a line would strike them through at some level.
 */
function drawTank(ctx, x, w, h, level, met) {
  if (met) {
    fillBox(ctx, x, 0, w, h, drawn("solid"));
    return;
  }
  const top = h * (1 - clamp01(level));
  if (level <= 0) return;
  fillBox(ctx, x, top, w, h - top, drawn("fill"));
  fillRound(ctx, x + w - 15, Math.min(h - 3, top), 15, 3, drawn("met"), 1.5);
}

/** The background of a card: its tanks side by side, `tankH` high, split by hairlines. */
function tanksImage(tanks, w, h, tankH = h) {
  const ctx = newCtx(w, h);
  const gap = 2;
  const tw = (w - gap * (tanks.length - 1)) / tanks.length;
  for (const [i, t] of tanks.entries()) {
    const x = i * (tw + gap);
    drawTank(ctx, x, tw, tankH, t.level, t.met);
    if (i) fillBox(ctx, x - gap, 0, gap, tankH, drawn("gap"));
  }
  if (tankH < h) fillBox(ctx, 0, tankH, w, gap, drawn("gap"));
  return ctx.getImage();
}

/** Where a metric is on its scale (0–1): your normal range is the middle third. Null without a value or a range. */
function levelOf(m) {
  if (!m.band || m.v == null) return null;
  const span = m.band[1] - m.band[0] || 1;
  return clamp01((m.v - (m.band[0] - span)) / (3 * span));
}

/** A vertical gauge: the green zone is your normal range and the line is today, in its status tone. */
function drawGauge(ctx, x, w, h, m) {
  fillBox(ctx, x, 0, w, h, drawn("plot"));
  const at = levelOf(m);
  if (at == null) return;
  fillBox(ctx, x, h / 3, w, h / 3, withAlpha(drawn("good"), 0.22));
  fillBox(ctx, x, Math.max(0, Math.min(h - 6, h * (1 - at) - 3)), w, 6, drawn(m.tone || "good"));
}

/** A gauge alone; the stack that shows it rounds its corners. */
function gaugeImage(m, w, h) {
  const ctx = newCtx(w, h);
  drawGauge(ctx, 0, w, h, m);
  return ctx.getImage();
}

/** The background of a small metric card: its gauge down the right edge. */
function edgeGaugeImage(m, w, h, gaugeW) {
  const ctx = newCtx(w, h);
  drawGauge(ctx, w - gaugeW, gaugeW, h, m);
  return ctx.getImage();
}

/** The background of the Body Battery card: its level through the day (00:00 → 24:00), a ring on the last point. */
function bbDayImage(series, w, h, headroom) {
  const ctx = newCtx(w, h);
  if (!series || series.length < 2) return ctx.getImage();
  const midnight = new Date();
  midnight.setHours(0, 0, 0, 0);
  const x = (ts) => clamp01((ts - midnight.getTime()) / 86400000) * w;
  const y = (lvl) => h - (lvl / 100) * (h - headroom);
  const pts = series.map(([ts, lvl]) => new Point(x(ts), y(lvl)));
  const [firstTs] = series[0];
  const [lastTs, lastLevel] = series.at(-1);
  fillPolygon(ctx, [new Point(x(firstTs), h), ...pts, new Point(x(lastTs), h)], drawn("fill"));
  const r = new Rect(x(lastTs) - 5, y(lastLevel) - 5, 10, 10);
  ctx.setFillColor(drawn("dot"));
  ctx.fillEllipse(r);
  ctx.setStrokeColor(drawn("met"));
  ctx.setLineWidth(3);
  ctx.strokeEllipse(r);
  return ctx.getImage();
}

const DAY_GAP = 6;

/** One small tank per day, today last. */
function daysImage(series, goal, w, h) {
  const ctx = newCtx(w, h);
  const tw = (w - DAY_GAP * (series.length - 1)) / series.length;
  for (const [i, v] of series.entries()) {
    const x = i * (tw + DAY_GAP);
    const fillH = clamp01(ratio(v, goal)) * h;
    fillRound(ctx, x, 0, tw, h, drawn("plot"), 8);
    // Paths cannot be clipped: a fill lower than its corners takes a smaller radius.
    if (isMet(v, goal)) fillRound(ctx, x, 0, tw, h, drawn("solid"), 8);
    else if (fillH > 1) fillRound(ctx, x, h - fillH, tw, fillH, drawn("fill"), Math.min(8, fillH / 2));
  }
  return ctx.getImage();
}

const LOCK_FILL = 0.36; // strength of the white (iOS tints it) that fills a Lock Screen tank

/** A Lock Screen tank, square: the stack that shows it rounds its corners. */
function lockTankImage(level, w, h) {
  const ctx = newCtx(w, h);
  fillBox(ctx, 0, 0, w, h, new Color("#FFFFFF", level >= 1 ? 1 : 0.18));
  const fillH = h * clamp01(level);
  if (level < 1 && fillH > 0) fillBox(ctx, 0, h - fillH, w, fillH, new Color("#FFFFFF", LOCK_FILL));
  return ctx.getImage();
}

/** The circular Lock Screen tank: the part of the circle under the level. */
function lockCircleImage(level, size) {
  const ctx = newCtx(size, size);
  const r = size / 2;
  if (level >= 1) {
    ctx.setFillColor(Color.white());
    ctx.fillEllipse(new Rect(0, 0, size, size));
  } else if (level > 0) {
    // From the left end of the surface, along the bottom, to its right end (0 = right, clockwise).
    const start = Math.asin(1 - 2 * level);
    const sweep = Math.PI - 2 * start;
    const points = Array.from({ length: 61 }, (_, i) => {
      const a = start + (sweep * i) / 60;
      return new Point(r + r * Math.cos(a), r + r * Math.sin(a));
    });
    fillPolygon(ctx, points, new Color("#FFFFFF", LOCK_FILL));
  }
  return ctx.getImage();
}

// ---------- Widget building blocks ----------

/** Weekday initials of the last `n` days, today last. */
function dayInitials(n) {
  const dow = (new Date().getDay() + 6) % 7;
  return Array.from({ length: n }, (_, i) => T.days[(((dow - (n - 1 - i)) % 7) + 7) % 7]);
}

/** The last `n` values of a series, today last, padded with nulls when there is less history. */
function lastN(series, n) {
  const s = (series || []).slice(-n);
  return [...new Array(n - s.length).fill(null), ...s];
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
const CARD_WIDTH = mediumWidth(Device.screenSize?.());
const FIT = (CARD_WIDTH - 28) / 310;
/** A width or height from the iPhone 15 Pro layout, scaled to this phone. */
const pt = (n) => Math.round(n * FIT);

const SMALL = [158, 158];
const MEDIUM = [338, 158];
const LARGE = [338, 354];
const PADDING = [13, 13, 12, 13];

/**
 * A card with its drawing edge to edge behind the content. The image goes on a stack that fills the widget, over the
 * card's gradient, so in the automatic theme the ground still follows light and dark mode.
 */
function newCard(image = null, padding = PADDING) {
  const w = new ListWidget();
  const g = new LinearGradient();
  g.colors = [themed("bg", 1, 0), themed("bg", 1, 1)];
  g.locations = [0, 1];
  w.backgroundGradient = g;
  w.setPadding(0, 0, 0, 0);
  const root = w.addStack();
  root.layoutVertically();
  root.setPadding(...padding);
  if (image) root.backgroundImage = image;
  return { w, root };
}

/** A row `width` wide whose content is centred: the caller adds it and closes with a spacer. */
function centered(parent, width) {
  const row = parent.addStack();
  row.size = new Size(width, 0);
  row.centerAlignContent();
  row.addSpacer();
  return row;
}

/** Text colours on a tank: white on solid cobalt; otherwise ink, and a secondary tone that reads on the tint. */
const onTank = (met) =>
  met ? { main: Color.white(), soft: Color.white() } : { main: ink(), soft: themed("ink", SOFT_ALPHA) };
const SOFT_ALPHA = 0.76;

/** Last sync time; ⚠︎ and amber when the widget is painting the cache. */
function addSync(stack, d, stale, color = muted(), warning = themed("bad")) {
  const text = `${stale ? "⚠︎ " : ""}${d.syncedAt || dash}`;
  addText(stack, text, stale ? Font.boldSystemFont(11) : Font.mediumSystemFont(11), stale ? warning : color);
}

/** Header row, as wide as the card: symbol, label and, on the right, the sync time. */
function addHeader(parent, symbol, label, d, stale, { sync = true, color = muted(), warning } = {}) {
  const h = parent.addStack();
  h.centerAlignContent();
  if (symbol) {
    addSymbol(h, symbol, 12, color);
    h.addSpacer(5);
  }
  if (label) addText(h, label, Font.semiboldSystemFont(12), color);
  h.addSpacer();
  if (sync) addSync(h, d, stale, color, warning);
  return h;
}

/** A big figure with a small unit. */
function addFigure(parent, text, size, color, { unit = "", unitColor = muted() } = {}) {
  const row = parent.addStack();
  row.bottomAlignContent();
  addText(row, text, Font.heavySystemFont(size), color);
  if (unit && text !== dash) {
    row.addSpacer(3);
    const u = row.addStack();
    u.setPadding(0, 0, Math.round(size * 0.12), 0); // stacks cannot align baselines: lift the unit by hand
    addText(u, unit, Font.semiboldSystemFont(Math.max(11, Math.round(size * 0.4))), unitColor);
  }
  return row;
}

const MARKS = { normal: "checkmark", low: "arrow.down", high: "arrow.up" };

/** Status chip: a small square in the tone's colour with ✓ ↓ ↑, and an optional word. */
function addChip(parent, st, tone, text = "") {
  const c = parent.addStack();
  c.centerAlignContent();
  const box = c.addStack();
  box.size = new Size(12, 12);
  box.cornerRadius = 3.5;
  box.backgroundColor = themed(tone);
  box.centerAlignContent();
  box.addSpacer();
  addSymbol(box, MARKS[st], 7.5, themed("glyph"));
  box.addSpacer();
  if (text) {
    c.addSpacer(5);
    addText(c, text, Font.semiboldSystemFont(12.5), ink());
  }
  return c;
}

/** Under an activity figure: "76 % de 10.000" until the goal is met, then "✓ Hecho". */
function addProgress(parent, item, colors) {
  if (!isMet(item.value, item.goal)) {
    const text = item.goal ? T.pctOf(pct(item.value ?? 0, item.goal), fmtInt(item.goal)) : " ";
    return addText(parent, text, Font.mediumSystemFont(12), colors.soft);
  }
  const row = parent.addStack();
  row.centerAlignContent();
  addSymbol(row, "checkmark", 10, colors.main);
  row.addSpacer(5);
  return addText(row, T.done, Font.semiboldSystemFont(12.5), colors.main);
}

// ---------- Activity widgets (default) ----------

/** The activity metrics of today, each against its daily goal. */
const ACTIVITY = {
  steps: (d) => ({ symbol: "figure.walk", label: T.steps, value: d.steps, goal: d.stepGoal }),
  kcal: (d) => ({ symbol: "flame.fill", label: T.kcal, value: d.kcalActive, goal: PARAMS.kcalGoal, unit: "kcal" }),
  // Garmin's goal is weekly: a day's share is a seventh of it.
  int: (d) => ({
    symbol: "bolt.fill",
    label: T.minToday,
    value: d.intensityToday,
    goal: d.intensityGoal ? Math.round(d.intensityGoal / 7) : null,
    unit: T.min,
  }),
};
const tankOf = (item) => ({ level: ratio(item.value, item.goal), met: isMet(item.value, item.goal) });
const activitySynced = (d) => d.steps != null;

/** A card before today's first sync: no tanks and no sync time, just what to do. */
function addNoSync(parent, size) {
  addFigure(parent, dash, size, ink());
  parent.addSpacer(4);
  addText(parent, T.noSync, Font.mediumSystemFont(12.5), muted());
  addText(parent, T.openGC, Font.mediumSystemFont(12.5), muted());
}

function buildActivitySmall(d, stale, kind) {
  const item = ACTIVITY[kind](d);
  if (item.value == null) {
    const { w, root } = newCard();
    addHeader(root, item.symbol, item.label, d, stale, { sync: false });
    root.addSpacer();
    addNoSync(root, 42);
    return w;
  }
  const tank = tankOf(item);
  const colors = onTank(tank.met);
  const { w, root } = newCard(tanksImage([tank], ...SMALL.map(pt)));
  const warning = tank.met ? colors.main : undefined;
  addHeader(root, item.symbol, item.label, d, stale, { color: colors.soft, warning });
  root.addSpacer();
  const text = fmtInt(item.value);
  addFigure(root, text, pt(text.length < 6 ? 42 : 36), colors.main, { unit: item.unit, unitColor: colors.soft });
  root.addSpacer(3);
  addProgress(root, item, colors);
  if (kind === "int" && d.intensityGoal) {
    const week = T.weekOf(fmtInt(d.intensityWeek), fmtInt(d.intensityGoal));
    addText(root, week, Font.mediumSystemFont(12), colors.soft);
  }
  return w;
}

/** The three tanks' texts, one column each: symbol on top; label, figure and progress at the bottom. */
function addTankColumns(parent, items, d, stale, { height, figure }) {
  const row = parent.addStack();
  row.size = new Size(0, height);
  for (const [i, item] of items.entries()) {
    const { met } = tankOf(item);
    const colors = onTank(met);
    const col = row.addStack();
    col.layoutVertically();
    col.size = new Size(Math.floor(CARD_WIDTH / items.length), 0);
    col.setPadding(13, 12, 12, 8);
    const last = i === items.length - 1;
    const warning = met ? colors.main : undefined;
    addHeader(col, item.symbol, "", d, stale, { sync: last, color: colors.soft, warning });
    col.addSpacer();
    addText(col, item.label, Font.semiboldSystemFont(12.5), colors.soft);
    const text = fmtInt(item.value);
    addFigure(col, text, pt(text.length < 6 ? figure : figure - 4), colors.main);
    addProgress(col, item, colors);
  }
  row.addSpacer(); // takes what rounding leaves, so the drawing always reaches the card's edge
}

const activityItems = (d) => ["steps", "kcal", "int"].map((kind) => ACTIVITY[kind](d));

function buildActivityMedium(d, stale) {
  if (!activitySynced(d)) {
    const { w, root } = newCard();
    addHeader(root, "figure.walk", T.steps, d, stale, { sync: false });
    root.addSpacer();
    addNoSync(root, 42);
    return w;
  }
  const items = activityItems(d);
  const { w, root } = newCard(tanksImage(items.map(tankOf), ...MEDIUM.map(pt)), [0, 0, 0, 0]);
  addTankColumns(root, items, d, stale, { height: 0, figure: 29 });
  return w;
}

function buildActivityLarge(d, stale) {
  const synced = activitySynced(d);
  const items = activityItems(d);
  const tanksH = pt(196);
  const tanks = synced ? items.map(tankOf) : [{ level: 0, met: false }];
  const { w, root } = newCard(tanksImage(tanks, ...LARGE.map(pt), tanksH), [0, 0, 0, 0]);
  if (synced) addTankColumns(root, items, d, stale, { height: tanksH, figure: 31 });
  else {
    const top = root.addStack();
    top.layoutVertically();
    top.size = new Size(0, tanksH);
    top.setPadding(...PADDING);
    addHeader(top, "figure.walk", T.steps, d, stale, { sync: false });
    top.addSpacer();
    addNoSync(top, 42);
  }
  const days = root.addStack();
  days.layoutVertically();
  days.setPadding(14, 14, 0, 14);
  const week = lastN(d.history?.steps, 7);
  const title = days.addStack();
  addText(title, T.stepsWeek, Font.semiboldSystemFont(12.5), muted());
  title.addSpacer();
  const done = week.filter((v) => isMet(v, d.stepGoal)).length;
  if (d.stepGoal) addText(title, T.doneOf(done, week.length), Font.semiboldSystemFont(12.5), ink());
  days.addSpacer(9);
  days.addImage(daysImage(week, d.stepGoal, pt(310), pt(88)));
  days.addSpacer(4);
  const initials = days.addStack();
  initials.spacing = DAY_GAP;
  const dayW = (pt(310) - DAY_GAP * (week.length - 1)) / week.length;
  for (const [i, initial] of dayInitials(week.length).entries()) {
    const isToday = i === week.length - 1;
    const cell = centered(initials, dayW);
    const font = isToday ? Font.boldSystemFont(12) : Font.mediumSystemFont(12);
    addText(cell, initial, font, isToday ? ink() : muted());
    cell.addSpacer();
  }
  root.addSpacer();
  return w;
}

// ---------- Body metric widgets ----------

/** Your normal range in figures ("50–56"), or an empty text. Sleep has none: it keeps Garmin's word. */
function rangeText(m) {
  if (!m.band || m.key === "sleep") return "";
  const f = METRICS[m.key].format;
  return `${f(m.band[0])}–${f(m.band[1])}`;
}

function buildSingle(d, stale, key) {
  const m = metricOf(d, key);
  const gaugeW = pt(40);
  const image = edgeGaugeImage(m, ...SMALL.map(pt), gaugeW);
  const { w, root } = newCard(image, [13, 13, 12, gaugeW + 7]);
  addHeader(root, m.symbol, T.short[key], d, stale);
  root.addSpacer();
  // Figure and unit share what the gauge leaves: the longer they are, the smaller.
  const size = m.text.length > 3 ? 31 : 42;
  addFigure(root, m.text, pt(m.unit.length > 3 ? size - 4 : size), ink(), { unit: m.unit });
  root.addSpacer(3);
  if (m.st) addChip(root, m.st, m.tone, m.word);
  const range = rangeText(m);
  if (range) {
    root.addSpacer(3);
    addText(root, m.st === "normal" ? range : `${T.normal} ${range}`, Font.mediumSystemFont(12), muted());
  }
  return w;
}

function buildBBSmall(d, stale) {
  const colors = onTank(false);
  const { w, root } = newCard(tanksImage([{ level: ratio(d.bb, 100), met: false }], ...SMALL.map(pt)));
  addHeader(root, "bolt.fill", T.bb, d, stale, { color: colors.soft });
  root.addSpacer();
  addFigure(root, fmt(d.bb), pt(42), colors.main, { unit: "%", unitColor: colors.soft });
  root.addSpacer(3);
  const charge = chargeOf(d);
  if (charge) addChip(root, charge.st, charge.tone, charge.word);
  return w;
}

/** Body Battery through the day, edge to edge, with the figure, last night's charge and what has been drained. */
function buildBBMedium(d, stale) {
  const colors = onTank(false);
  const { w, root } = newCard(bbDayImage(d.bbSeries, ...MEDIUM.map(pt), 34), [13, 14, 12, 14]);
  addHeader(root, "bolt.fill", T.bb, d, stale, { color: colors.soft });
  root.addSpacer();
  const row = root.addStack();
  row.bottomAlignContent();
  addFigure(row, fmt(d.bb), pt(48), colors.main, { unit: "%", unitColor: colors.soft });
  row.addSpacer(12);
  const side = row.addStack();
  side.layoutVertically();
  side.spacing = 3;
  side.setPadding(0, 0, 6, 0);
  const charge = chargeOf(d);
  if (charge) addChip(side, charge.st, charge.tone, charge.word);
  if (d.bbDrained != null) addText(side, T.drainedToday(d.bbDrained), Font.mediumSystemFont(12.5), colors.soft);
  row.addSpacer();
  return w;
}

function buildMetricsMedium(d, stale) {
  const { w, root } = newCard(null, [13, 14, 12, 14]);
  addHeader(root, null, T.metrics, d, stale);
  root.addSpacer(8);
  const row = root.addStack();
  for (const [i, key] of ["rhr", "hrv", "resp", "spo2", "stress"].entries()) {
    if (i) row.addSpacer();
    const m = metricOf(d, key);
    const col = row.addStack();
    col.layoutVertically();
    const gauge = col.addStack();
    gauge.cornerRadius = 8;
    gauge.addImage(gaugeImage(m, pt(54), pt(68)));
    col.addSpacer(6);
    const value = centered(col, pt(54));
    addText(value, m.text, Font.heavySystemFont(18), ink());
    if (m.st && m.st !== "normal") {
      value.addSpacer(3);
      addChip(value, m.st, m.tone);
    }
    value.addSpacer();
    const name = centered(col, pt(54));
    addText(name, T.short[key], Font.semiboldSystemFont(12), muted());
    name.addSpacer();
  }
  return w;
}

function buildMetricsSmall(d, stale) {
  const { w, root } = newCard();
  addHeader(root, null, T.metrics, d, stale);
  for (const key of ["hrv", "rhr", "sleep", "stress"]) {
    root.addSpacer();
    const m = metricOf(d, key);
    const r = root.addStack();
    r.centerAlignContent();
    addSymbol(r, m.symbol, 12, muted());
    r.addSpacer(6);
    addText(r, T.short[key], Font.semiboldSystemFont(12.5), muted());
    r.addSpacer();
    addText(r, m.text, Font.heavySystemFont(18), ink());
    if (m.st) {
      r.addSpacer(6);
      addChip(r, m.st, m.tone);
    }
  }
  return w;
}

const HEALTH_KEYS = ["sleep", "hrv", "rhr", "stress", "resp", "spo2"];

/** What the large health card says: last night and Body Battery, then what is worth a look (`bad`) among the rest. */
function healthSentence(d, metrics) {
  const lines = T.nightAndBattery(d.sleepQualifier, d.bb).map((text) => ({ text, tone: null }));
  const rest = metrics.filter((m) => m.key !== "sleep" && m.st);
  const bad = rest.filter((m) => m.tone === "bad");
  if (bad.length) lines.push({ text: T.watch(bad.map((m) => m.key)), tone: "bad" });
  else if (rest.length) lines.push({ text: T.restFine, tone: null });
  if (!lines.length) lines.push({ text: T.noHealth, tone: null });
  return lines;
}

function addHealthRow(parent, m, single) {
  const bad = m.tone === "bad";
  const big = bad && single;
  const line = parent.addStack();
  line.size = new Size(pt(310), 1);
  line.backgroundColor = themed("bar");
  line.addSpacer();
  const r = parent.addStack();
  r.size = new Size(pt(310), pt(big ? 40 : 29));
  r.centerAlignContent();
  addSymbol(r, m.symbol, 13, bad ? themed("bad") : muted());
  r.addSpacer(8);
  addText(r, m.label, bad ? Font.boldSystemFont(big ? 16 : 14) : Font.semiboldSystemFont(14), ink());
  r.addSpacer();
  const range = rangeText(m);
  const note = m.key === "sleep" ? [m.word, m.unit].filter(Boolean).join(", ") : range && `${T.usual} ${range}`;
  if (note) addText(r, note, Font.mediumSystemFont(12.5), muted());
  const value = r.addStack();
  value.size = new Size(pt(big ? 54 : 48), 0);
  value.addSpacer();
  addText(value, m.text, Font.heavySystemFont(big ? 24 : 17), ink());
  r.addSpacer(8);
  if (m.st) addChip(r, m.st, m.tone);
  else r.addSpacer(12);
}

/** Large health: a sentence with what matters now, then every metric with its range, the ones to look at first. */
function buildHealthLarge(d, stale) {
  const { w, root } = newCard(null, [13, 14, 8, 14]);
  addHeader(root, null, T.health, d, stale);
  root.addSpacer(6);
  const metrics = HEALTH_KEYS.map((key) => metricOf(d, key));
  for (const { text, tone } of healthSentence(d, metrics)) {
    addText(root, text, Font.boldSystemFont(pt(31)), tone ? themed(tone) : ink());
  }
  root.addSpacer();
  const bad = metrics.filter((m) => m.tone === "bad");
  for (const m of [...bad, ...metrics.filter((o) => o.tone !== "bad")]) addHealthRow(root, m, bad.length === 1);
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
const STATUS_SYMBOLS = { normal: "checkmark.square.fill", low: "arrow.down.square.fill", high: "arrow.up.square.fill" };

/** A figure for a tank as narrow as the Lock Screen's: "7,6k" and "11k" from a thousand up. */
function fmtShort(n) {
  if (n == null || n < 1000) return fmtInt(n);
  return n < 10000 ? `${fmtDec(Math.floor(n / 100) / 10)}k` : `${Math.floor(n / 1000)}k`;
}

/** The tanks a Lock Screen widget can show: today's activity, and for health Body Battery and the sleep score. */
function lockItem(d, key) {
  if (ACTIVITY[key]) {
    const item = ACTIVITY[key](d);
    return { symbol: item.symbol, text: fmtShort(item.value), level: ratio(item.value, item.goal) };
  }
  // Never solid: a full battery is not a goal met.
  const scored = (v) => Math.min(0.99, ratio(v, 100));
  if (key === "bb") return { symbol: "bolt.fill", text: fmt(d.bb), level: scored(d.bb) };
  const m = metricOf(d, key);
  return { symbol: m.symbol, text: m.text, level: key === "sleep" ? scored(m.v) : 0, st: m.st };
}

/** Which item the circular widget shows for each view. */
function circleKey(view) {
  if (view === "activity") return "steps";
  return view === "health" || view === "metrics" ? "bb" : view;
}

// Symbol and figure on a tank; black where it is solid white, so iOS keeps them readable when it tints the widget.
function addLockTexts(parent, item, size, gap) {
  const color = item.level >= 1 ? Color.black() : Color.white();
  const top = parent.addStack();
  top.addSpacer();
  addSymbol(top, item.symbol, 13, color);
  if (item.st && item.st !== "normal") {
    top.addSpacer(2);
    addSymbol(top, STATUS_SYMBOLS[item.st], 11, color);
  }
  top.addSpacer();
  if (gap) parent.addSpacer(gap);
  else parent.addSpacer();
  const bottom = parent.addStack();
  bottom.addSpacer();
  addText(bottom, item.text, Font.heavySystemFont(size), color);
  bottom.addSpacer();
}

const LOCK_CIRCLE = 72;

/** Circular Lock Screen widget: one tank. */
function buildLockCircle(d, view) {
  const item = lockItem(d, circleKey(view));
  const w = new ListWidget();
  w.addAccessoryWidgetBackground = true;
  w.setPadding(0, 0, 0, 0);
  const root = w.addStack();
  root.layoutVertically();
  root.backgroundImage = lockCircleImage(item.level, LOCK_CIRCLE);
  root.addSpacer();
  addLockTexts(root, item, 17, 2);
  root.addSpacer();
  return w;
}

const LOCK_VIEWS = { int: ["kcal", "int", "steps"], health: ["bb", "sleep", "hrv"] };

/** Rectangular Lock Screen widget: three tanks, each with its symbol and figure. */
function buildLockTanks(d, health, view) {
  const w = new ListWidget();
  if (!health && !activitySynced(d)) {
    addSymbol(w, "figure.walk", 12);
    addText(w, T.noSync, Font.semiboldSystemFont(13));
    addText(w, T.openGC, Font.systemFont(12), dim());
    return w;
  }
  const row = w.addStack();
  row.spacing = 4;
  const keys = (health ? LOCK_VIEWS.health : LOCK_VIEWS[view]) || ["steps", "kcal", "int"];
  for (const key of keys) {
    const item = lockItem(d, key);
    const size = [pt(49), pt(64)];
    const tank = row.addStack();
    tank.layoutVertically();
    tank.size = new Size(...size);
    tank.cornerRadius = 11;
    tank.backgroundImage = lockTankImage(item.level, ...size);
    tank.setPadding(8, 2, 7, 2);
    addLockTexts(tank, item, 16);
  }
  return w;
}

/** A card with a message; the Lock Screen gets `short` when given, as it fits only a few words. */
function buildMessage(message, short = message) {
  const accessory = (config.widgetFamily || "").startsWith("accessory");
  const card = accessory ? null : newCard();
  const w = card ? card.w : new ListWidget();
  const parent = card ? card.root : w;
  addText(parent, accessory ? "Garmin ⚠︎" : "Garmin Health", Font.boldSystemFont(13), accessory ? Color.white() : ink());
  const t = parent.addText(accessory ? short : message);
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
  accessoryCircular: [(d, _, view) => buildLockCircle(d, view), (d, _, view) => buildLockCircle(d, view)],
  accessoryRectangular: [(d, _, view) => buildLockTanks(d, false, view), (d) => buildLockTanks(d, true)],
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
