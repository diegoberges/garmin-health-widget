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
// Widget parameter (long-press the widget → Edit Widget → Parameter), optional:
//   kcal=600     daily active-calorie goal (Garmin has none; default 500)
//   min=30       daily intensity-minutes goal (default: Garmin's weekly goal ÷ 7)
//   salud|health Body Battery-focused view instead of the activity rings
//   tema=blanco|negro|color (or theme=white|black|color) fixed theme; without it the widget
//                follows the iPhone's light or dark mode

const BASE = "https://personal.connectapi.garmin.com";
const TOKEN_PATH = "/personalapitoken-service/personal-api/personal-api-key/token";
const KEY_ID = "garmin_health_api_key";
const TOKEN_ID = "garmin_health_token";
const CACHE_FILE = "garmin-health-cache.json";
const REFRESH_MINUTES = 15;
const DEFAULT_KCAL_GOAL = 500;
const VERSION = "2.4.0";
const SOURCE_URL =
  "https://raw.githubusercontent.com/diegoberges/garmin-health-widget/main/scriptable/Garmin%20Health.js";

// Activity ring colors (outer → inner)
// Themes: white, black and color. Ring colours are the widget's own: steps blue, calories orange, intensity green.
const THEMES = {
  white: {
    bg: ["#FFFFFF", "#EEF2F7"],
    track: "#DDE3EA",
    ink: "#13294B",
    steps: "#1D5FD0",
    kcal: "#C25400",
    int: "#17804A",
  },
  black: {
    bg: ["#1B2029", "#0D1016"],
    track: "#2A313C",
    ink: "#FFFFFF",
    steps: "#4A93FE",
    kcal: "#F9762C",
    int: "#27D271",
  },
  color: {
    bg: ["#B4DDF6", "#8CC5EA"],
    track: "#EAF6FD",
    ink: "#13294B",
    steps: "#1A4FB0",
    kcal: "#B84A00",
    int: "#146E3F",
  },
};
// Drawn images cannot follow light/dark on their own. The automatic theme draws the rings in the black theme's
// colours, the same as the website, which also stay vivid on a light ground; the track is a grey that reads on both.
const AUTO_DRAWN = { ink: "#8A94A6", steps: THEMES.black.steps, kcal: THEMES.black.kcal, int: THEMES.black.int };
const THEME_NAMES = {
  blanco: "white",
  white: "white",
  claro: "white",
  light: "white",
  negro: "black",
  black: "black",
  oscuro: "black",
  dark: "black",
  color: "color",
  colour: "color",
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
      "Pega tu Personal API Key (Garmin Connect web → Settings → Personal API Key).\nSe guarda en el Keychain del iPhone.",
    save: "Guardar",
    cancel: "Cancelar",
    close: "Cerrar",
    steps: "Pasos",
    active: "Calorías activas",
    intensity: "Intensidad",
    week: "semana",
    sleep: "Sueño",
    rest: "Reposo",
    stress: "Estrés",
    weeklyHrv: "HRV semanal",
    sleepQuality: "Calidad sueño",
    floors: "Pisos",
    distance: "Distancia",
    totalKcal: "Calorías totales",
    spo2: "SpO2 · Resp.",
    bpm: "lpm",
    rpm: "rpm",
    min: "min",
    decimal: ",",
    thousands: ".",
    hrvStatus: { BALANCED: "Equilibrada", UNBALANCED: "Desequil.", LOW: "Baja", POOR: "Deficiente" },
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
    pHealth: "Vista previa: modo salud (mediano)",
    viewData: "Ver datos (JSON)",
    cacheError: (e) => `Caché (error: ${e})`,
    currentData: "Datos actuales",
    changeKey: "Cambiar clave",
    checkUpdate: "Buscar actualización",
    openToSetKey: "Abre el script en Scriptable para poner tu clave.",
  },
  en: {
    keyTitle: "Garmin key",
    keyMessage:
      "Paste your Personal API Key (Garmin Connect web → Settings → Personal API Key).\nIt is stored in the iPhone Keychain.",
    save: "Save",
    cancel: "Cancel",
    close: "Close",
    steps: "Steps",
    active: "Active calories",
    intensity: "Intensity",
    week: "week",
    sleep: "Sleep",
    rest: "Resting",
    stress: "Stress",
    weeklyHrv: "Weekly HRV",
    sleepQuality: "Sleep quality",
    floors: "Floors",
    distance: "Distance",
    totalKcal: "Total calories",
    spo2: "SpO2 · Resp.",
    bpm: "bpm",
    rpm: "brpm",
    min: "min",
    decimal: ".",
    thousands: ",",
    hrvStatus: { BALANCED: "Balanced", UNBALANCED: "Unbalanced", LOW: "Low", POOR: "Poor" },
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
    pHealth: "Preview: health mode (medium)",
    viewData: "View data (JSON)",
    cacheError: (e) => `Cache (error: ${e})`,
    currentData: "Current data",
    changeKey: "Change key",
    checkUpdate: "Check for update",
    openToSetKey: "Open the script in Scriptable to add your key.",
  },
}[LANG];

// ---------- Widget parameter ----------

function parseParams(raw) {
  const p = { kcalGoal: DEFAULT_KCAL_GOAL, minGoal: null, health: false, theme: "auto" };
  for (const token of String(raw || "")
    .toLowerCase()
    .split(/[\s,;]+/)
    .filter(Boolean)) {
    const m = /^kcal=(\d+)$/.exec(token);
    if (m) p.kcalGoal = Math.max(1, Number.parseInt(m[1], 10));
    const mn = /^min=(\d+)$/.exec(token);
    if (mn) p.minGoal = Math.max(1, Number.parseInt(mn[1], 10));
    if (token === "salud" || token === "health") p.health = true;
    const th = token.match(/^(?:tema|theme)=(\w+)$/);
    if (th && THEME_NAMES[th[1]]) p.theme = THEME_NAMES[th[1]];
  }
  return p;
}
const PARAMS = parseParams(args.widgetParameter);

// ---------- Theme colours ----------

const THEME = THEMES[PARAMS.theme] || null; // null: follow the iPhone's light or dark mode

/** A theme colour for text and backgrounds; in the automatic theme it switches with light and dark mode. */
function themed(key, alpha = 1, index = null) {
  const pick = (t) => (index == null ? t[key] : t[key][index]);
  if (THEME) return new Color(pick(THEME), alpha);
  return Color.dynamic(new Color(pick(THEMES.white), alpha), new Color(pick(THEMES.black), alpha));
}
const ink = (alpha = 1) => themed("ink", alpha);
/** A fixed colour for drawn images (rings, charts). */
const drawn = (key) => new Color(THEME ? THEME[key] : AUTO_DRAWN[key]);
const darkGround = () => PARAMS.theme === "black";
/** The empty part of every ring: one neutral per theme, never a dim copy of the ring's colour. */
const trackColor = () => (THEME ? new Color(THEME.track) : new Color(AUTO_DRAWN.ink, 0.3));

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

const optional = (promise) =>
  promise.catch((e) => {
    console.warn(e.message);
    return null;
  });
const intensityOf = (d) => {
  const im = d.intensityMinutes || {};
  return (im.moderate || 0) + 2 * (im.vigorous || 0); // Garmin counts vigorous minutes double
};

async function fetchData() {
  const now = new Date();
  const today = ymd(now);
  const yesterday = ymd(new Date(now.getTime() - 86400000));
  const monday = ymd(new Date(now.getTime() - ((now.getDay() + 6) % 7) * 86400000));
  // biome-ignore lint/complexity/useMathMinMax: these are "yyyy-MM-dd" strings, Math.min would return NaN
  const start = monday < yesterday ? monday : yesterday;

  // Sequential on purpose: the first call obtains and caches the token, the rest reuse it.
  const summaries = await api(`/usersummary-service/v2/dailysummaries?startDate=${start}&endDate=${today}`);
  const sleep = await optional(api(`/sleep-service/sleep/dailySleep?date=${today}`));
  const hrv = await optional(api(`/hrv-service/hrv/${today}`));
  const bbReport = await optional(
    api(`/wellness-service/wellness/bodyBattery/reports/daily?startDate=${today}&endDate=${today}&chunks=96`),
  );

  const days = summaries?.data || [];
  const day = days.find((d) => d.calendarDate === today) || {};
  // Most recent day with Body Battery (early in the morning it may still be yesterday).
  const bbDay = [...days].reverse().find((d) => d.bodyBattery && d.bodyBattery.latestValue != null) || day;
  const bb = bbDay.bodyBattery || {};
  const mv = day.movement || {};
  const steps = mv.steps || {};
  const floors = mv.floorsAscended || {};
  const cal = day.calories || {};
  const hrvSum = hrv?.hrvSummary || {};
  const sleepOverall = sleep?.sleepScores?.overall || {};
  const syncedAt = (day.wellnessChronology || bbDay.wellnessChronology)?.endTimestampLocal;

  // Body Battery series for today: [[timestamp, level], ...], downsampled to ≤ 96 points.
  const raw = (bbReport?.[0]?.bodyBatteryValuesArray || []).filter((v) => v?.[1] != null);
  const stride = Math.max(1, Math.ceil(raw.length / 96));
  const bbSeries = raw.filter((_, i) => i % stride === 0 || i === raw.length - 1);

  return {
    steps: steps.value ?? null,
    stepGoal: steps.goal ?? null,
    distance: steps.distanceInMeters ?? null,
    floors: floors.value ?? null,
    floorGoal: floors.goal ?? null,
    kcalActive: cal.burnedActive ?? null,
    kcalTotal: cal.burnedTotal ?? null,
    intensityToday: day.intensityMinutes ? intensityOf(day) : null,
    intensityWeek: days.filter((d) => d.calendarDate >= monday).reduce((s, d) => s + intensityOf(d), 0),
    intensityGoal: day.intensityMinutes?.goal ?? null,
    rhr: day.heartRate?.restingValue ?? null,
    stress: day.stress?.avgLevel ?? null,
    spo2: day.pulseOx?.avgValue ?? null,
    respiration: day.respiration?.avgValue ?? null,
    bb: bb.latestValue ?? null,
    bbMin: bb.minValue ?? null,
    bbMax: bb.maxValue ?? null,
    bbCharged: bb.chargedValue ?? null,
    bbDrained: bb.drainedValue ?? null,
    bbSeries,
    sleepScore: sleepOverall.value ?? null,
    sleepQualifier: sleepOverall.qualifierKey ?? null,
    sleepSeconds: sleep?.sleepTimeSeconds ?? null,
    hrv: hrvSum.lastNightAvg ?? null,
    hrvWeekly: hrvSum.weeklyAvg ?? null,
    hrvStatus: hrvSum.status ?? null,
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
    if (fm.fileExists(cachePath())) {
      return { data: JSON.parse(fm.readString(cachePath())), stale: true, error: e.message };
    }
    return { data: null, stale: true, error: e.message };
  }
}

// ---------- Formatting ----------

const dash = "—";
const fmt = (v) => (v == null ? dash : String(v));
const ratio = (v, goal) => (v == null || !goal ? 0 : v / goal);
const dailyIntensityGoal = (d) =>
  PARAMS.minGoal ?? (d.intensityGoal ? Math.max(1, Math.round(d.intensityGoal / 7)) : null);

function fmtInt(n) {
  if (n == null) return dash;
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, T.thousands);
}

function fmtK(n) {
  if (n == null) return dash;
  if (n < 1000) return String(Math.round(n));
  const k = (n / 1000).toFixed(1);
  return `${k.endsWith(".0") ? k.slice(0, -2) : k.replace(".", T.decimal)}k`;
}

function fmtKm(m) {
  return m == null ? dash : `${(m / 1000).toFixed(1).replace(".", T.decimal)} km`;
}

function fmtDuration(sec) {
  if (sec == null) return dash;
  const h = Math.floor(sec / 3600);
  const m = Math.round((sec % 3600) / 60);
  return `${h}h${String(m).padStart(2, "0")}`;
}

// Status colours, each as [on a light ground, on a dark ground].
const STATUS = {
  good: ["#05773B", "#27D271"],
  fair: ["#4D7800", "#94D53C"],
  info: ["#00738D", "#00C6E8"],
  warn: ["#875900", "#E6A400"],
  bad: ["#B02B27", "#FF655A"],
  heart: ["#AB285C", "#F56696"],
  purple: ["#7A41AF", "#B682ED"],
};

/** A status colour for text and symbols; `image` gives a fixed one for drawn images. */
function statusColor(name, image = false) {
  if (!name) return Color.gray();
  const [light, dark] = STATUS[name];
  if (THEME) return new Color(darkGround() ? dark : light);
  return image ? new Color(dark) : Color.dynamic(new Color(light), new Color(dark));
}

function bbLevel(v) {
  if (v == null) return null;
  if (v >= 75) return "good";
  if (v >= 50) return "fair";
  return v >= 25 ? "warn" : "bad";
}
const bbColor = (v, image = false) => statusColor(bbLevel(v), image);

function hrvColor(s) {
  return statusColor({ BALANCED: "good", UNBALANCED: "warn", LOW: "warn", POOR: "bad" }[s]);
}

function scoreColor(v) {
  if (v == null) return Color.gray();
  if (v >= 80) return statusColor("good");
  if (v >= 60) return statusColor("info");
  return statusColor(v >= 40 ? "warn" : "bad");
}

const withAlpha = (c, a) => new Color(c.hex, a);
const GRAY = ink(0.55);

// ---------- Drawing ----------

function newCtx(w, h) {
  const ctx = new DrawContext();
  ctx.size = new Size(w, h);
  ctx.opaque = false;
  ctx.respectScreenScale = true;
  return ctx;
}

// Stroke an arc (degrees, 0 = top, clockwise). Square ends, like the rest of the widget's drawing.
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

// Rings are closed circles that fill clockwise from 12 o'clock, with square ends (same as the website).
const ringEnd = (v) => Math.max(3, 360 * v);

// Concentric progress rings. rings: [{ value: 0..n, color, track }]
function ringsImage(rings, size, { width = size * 0.12, gap = size * 0.025, center = null } = {}) {
  const ctx = newCtx(size, size);
  const c = size / 2;
  rings.forEach((ring, i) => {
    const r = c - width / 2 - 1 - i * (width + gap);
    if (r <= width / 2) return;
    strokeArc(ctx, c, c, r, 0, 360, ring.track, width);
    const v = Math.max(0, Math.min(ring.value, 1));
    if (v > 0.005) strokeArc(ctx, c, c, r, 0, ringEnd(v), ring.color, width);
  });
  if (center) {
    const fs = center.size || size * 0.28;
    ctx.setTextAlignedCenter();
    ctx.setTextColor(center.color || Color.white());
    ctx.setFont(Font.boldRoundedSystemFont(fs));
    ctx.drawTextInRect(center.text, new Rect(0, c - fs * 0.62, size, fs * 1.3));
  }
  return ctx.getImage();
}

function activityRings(d, size, opts = {}, mono = false) {
  const mk = (value, color) => ({
    value,
    color: mono ? Color.white() : color,
    track: mono ? new Color("#FFFFFF", 0.22) : trackColor(),
  });
  return ringsImage(
    [
      mk(ratio(d.steps, d.stepGoal), drawn("steps")),
      mk(ratio(d.kcalActive, PARAMS.kcalGoal), drawn("kcal")),
      mk(ratio(d.intensityToday, dailyIntensityGoal(d)), drawn("int")),
    ],
    size,
    opts,
  );
}

function barImage(value, w, h, color, track) {
  const ctx = newCtx(w, h);
  const r = h / 2;
  const bg = new Path();
  bg.addRoundedRect(new Rect(0, 0, w, h), r, r);
  ctx.addPath(bg);
  ctx.setFillColor(track);
  ctx.fillPath();
  const fw = Math.max(h, w * Math.max(0, Math.min(value, 1)));
  if (value > 0) {
    const fg = new Path();
    fg.addRoundedRect(new Rect(0, 0, fw, h), r, r);
    ctx.addPath(fg);
    ctx.setFillColor(color);
    ctx.fillPath();
  }
  return ctx.getImage();
}

// Body Battery over the day (00:00 → 24:00), filled area + line.
function bbChartImage(series, w, h, color) {
  const ctx = newCtx(w, h);
  const grid = new Path();
  grid.move(new Point(0, h / 2));
  grid.addLine(new Point(w, h / 2));
  ctx.addPath(grid);
  ctx.setStrokeColor(withAlpha(drawn("ink"), 0.15));
  ctx.setLineWidth(1);
  ctx.strokePath();
  if (!series || series.length < 2) return ctx.getImage();

  const midnight = new Date();
  midnight.setHours(0, 0, 0, 0);
  const x = (ts) => Math.max(0, Math.min(w, ((ts - midnight.getTime()) / 86400000) * w));
  const y = (lvl) => h - 2 - (lvl / 100) * (h - 4);
  const pts = series.map(([ts, lvl]) => new Point(x(ts), y(lvl)));

  const area = new Path();
  area.move(new Point(pts[0].x, h));
  area.addLines(pts);
  area.addLine(new Point(pts[pts.length - 1].x, h));
  area.closeSubpath();
  ctx.addPath(area);
  ctx.setFillColor(withAlpha(color, 0.25));
  ctx.fillPath();

  const line = new Path();
  line.addLines(pts);
  ctx.addPath(line);
  ctx.setStrokeColor(color);
  ctx.setLineWidth(2);
  ctx.strokePath();

  const last = pts[pts.length - 1];
  ctx.setFillColor(color);
  ctx.fillEllipse(new Rect(last.x - 3, last.y - 3, 6, 6));
  return ctx.getImage();
}

// A single ring with a number inside (health mode).
function ringImage(value, { size, lineWidth, color, track, textColor, label }) {
  const ctx = newCtx(size, size);
  const c = size / 2;
  const r = c - lineWidth / 2 - 1;
  strokeArc(ctx, c, c, r, 0, 360, track, lineWidth);
  if (value != null && value > 0) strokeArc(ctx, c, c, r, 0, ringEnd(Math.min(value, 100) / 100), color, lineWidth);
  const fontSize = size * (label ? 0.3 : 0.36);
  ctx.setTextAlignedCenter();
  ctx.setTextColor(textColor);
  ctx.setFont(Font.boldRoundedSystemFont(fontSize));
  const textTop = c - fontSize * (label ? 0.8 : 0.62);
  ctx.drawTextInRect(fmt(value), new Rect(0, textTop, size, fontSize * 1.3));
  if (label) {
    const lf = size * 0.11;
    ctx.setFont(Font.semiboldSystemFont(lf));
    ctx.drawTextInRect(label, new Rect(0, textTop + fontSize * 1.15, size, lf * 1.4));
  }
  return ctx.getImage();
}

// ---------- Widget building blocks ----------

function addSymbol(stack, name, size, color) {
  // Fallback in case a symbol does not exist on this iOS version
  const sym = SFSymbol.named(name) || SFSymbol.named("circle.fill");
  const img = stack.addImage(sym.image);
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

function homeBackground(w) {
  const g = new LinearGradient();
  g.colors = [themed("bg", 1, 0), themed("bg", 1, 1)];
  g.locations = [0, 1];
  w.backgroundGradient = g;
}

function footer(w, d, stale, extra = "") {
  const f = w.addStack();
  f.centerAlignContent();
  if (extra) addText(f, extra, Font.mediumSystemFont(10), GRAY);
  f.addSpacer();
  addText(f, `${stale ? "⚠︎ " : ""}Sync ${d.syncedAt || dash}`, Font.mediumSystemFont(10), ink(stale ? 0.7 : 0.4));
}

// "Label" small gray, then "value / goal unit" in the ring's colour.
function statBlock(parent, label, value, goal, unit, ring, big = 20) {
  const color = themed(ring);
  const s = parent.addStack();
  s.layoutVertically();
  addText(s, label, Font.semiboldSystemFont(11), GRAY);
  const row = s.addStack();
  row.bottomAlignContent();
  addText(row, value, Font.semiboldRoundedSystemFont(big), color);
  addText(row, goal ? `/${goal}` : "", Font.semiboldRoundedSystemFont(big * 0.7), color);
  row.addSpacer(3);
  addText(row, unit, Font.semiboldSystemFont(big * 0.55), themed(ring, 0.8));
  return s;
}

function activityStats(parent, d, big) {
  parent.spacing = big > 18 ? 6 : 3;
  statBlock(parent, T.steps, fmtInt(d.steps), fmtInt(d.stepGoal), "", "steps", big);
  statBlock(parent, T.active, fmtInt(d.kcalActive), fmtInt(PARAMS.kcalGoal), "kcal", "kcal", big);
  const weekGoal = d.intensityGoal ? `/${d.intensityGoal}` : "";
  const weekRef = d.intensityWeek != null ? ` (${d.intensityWeek}${weekGoal} ${T.week})` : "";
  const intLabel = `${T.intensity}${weekRef}`;
  statBlock(parent, intLabel, fmt(d.intensityToday), fmt(dailyIntensityGoal(d)), T.min, "int", big);
}

function tile(parent, symbol, color, label, value) {
  const t = parent.addStack();
  t.layoutVertically();
  t.setPadding(6, 8, 6, 8);
  t.cornerRadius = 10;
  t.backgroundColor = ink(0.06);
  const top = t.addStack();
  top.centerAlignContent();
  addSymbol(top, symbol, 10, color);
  top.addSpacer(4);
  addText(top, label, Font.semiboldSystemFont(10), GRAY);
  top.addSpacer();
  const v = t.addStack();
  addText(v, value, Font.semiboldRoundedSystemFont(14), ink());
  v.addSpacer();
  return t;
}

const healthLine = (d) => `⚡${fmt(d.bb)}  ☾${fmt(d.sleepScore)}  HRV ${fmt(d.hrv)}`;

// ---------- Activity widgets (default) ----------

function buildSmall(d, stale) {
  const w = new ListWidget();
  homeBackground(w);
  w.setPadding(12, 12, 10, 12);

  const top = w.addStack();
  top.topAlignContent();
  top.addImage(activityRings(d, 66, { width: 8, gap: 2 }));
  top.addSpacer();
  const bb = top.addStack();
  bb.layoutVertically();
  addText(bb, "⚡", Font.systemFont(11), bbColor(d.bb));
  addText(bb, fmt(d.bb), Font.boldRoundedSystemFont(15), bbColor(d.bb));

  w.addSpacer(6);
  const line = (value, goal, unit, ring) => {
    const r = w.addStack();
    r.bottomAlignContent();
    addText(r, value, Font.semiboldRoundedSystemFont(15), themed(ring));
    addText(r, `/${goal}`, Font.semiboldRoundedSystemFont(11), themed(ring));
    r.addSpacer(2);
    addText(r, unit, Font.semiboldSystemFont(9), themed(ring, 0.8));
  };
  line(fmtK(d.steps), fmtK(d.stepGoal), T.steps.toUpperCase(), "steps");
  line(fmtInt(d.kcalActive), fmtInt(PARAMS.kcalGoal), "KCAL", "kcal");
  line(fmt(d.intensityToday), fmt(dailyIntensityGoal(d)), "MIN", "int");
  w.addSpacer();
  footer(w, d, stale);
  return w;
}

function buildMedium(d, stale) {
  const w = new ListWidget();
  homeBackground(w);
  w.setPadding(14, 14, 10, 14);

  const row = w.addStack();
  row.centerAlignContent();
  row.addImage(activityRings(d, 112, { width: 14, gap: 3 }));
  row.addSpacer(16);
  const right = row.addStack();
  right.layoutVertically();
  activityStats(right, d, 17);
  row.addSpacer();

  w.addSpacer();
  footer(w, d, stale, healthLine(d));
  return w;
}

function buildLarge(d, stale) {
  const w = new ListWidget();
  homeBackground(w);
  w.setPadding(14, 14, 10, 14);

  // Activity
  const row = w.addStack();
  row.centerAlignContent();
  row.addImage(activityRings(d, 104, { width: 13, gap: 3 }));
  row.addSpacer(14);
  const right = row.addStack();
  right.layoutVertically();
  activityStats(right, d, 16);
  row.addSpacer();

  w.addSpacer(10);

  // Body Battery over the day
  const bbHead = w.addStack();
  bbHead.bottomAlignContent();
  addSymbol(bbHead, "bolt.fill", 11, bbColor(d.bb));
  bbHead.addSpacer(4);
  addText(bbHead, "Body Battery", Font.semiboldSystemFont(11), GRAY);
  bbHead.addSpacer(6);
  addText(bbHead, fmt(d.bb), Font.boldRoundedSystemFont(15), bbColor(d.bb));
  bbHead.addSpacer();
  addText(
    bbHead,
    `+${fmt(d.bbCharged)} / −${fmt(d.bbDrained)} · ${fmt(d.bbMin)}–${fmt(d.bbMax)}`,
    Font.mediumSystemFont(10),
    GRAY,
  );
  w.addSpacer(3);
  w.addImage(bbChartImage(d.bbSeries, 300, 40, bbColor(d.bb, true)));

  w.addSpacer(8);

  // Everything else, 2 columns
  const hrvText = d.hrv == null ? dash : `${d.hrv} ms · ${T.hrvStatus[d.hrvStatus] || dash}`;
  const spo2Text = d.spo2 == null ? dash : `${d.spo2}%`;
  const tiles = [
    [
      "moon.zzz.fill",
      scoreColor(d.sleepScore),
      T.sleep,
      d.sleepScore == null ? dash : `${d.sleepScore} · ${fmtDuration(d.sleepSeconds)}`,
    ],
    ["waveform.path.ecg", hrvColor(d.hrvStatus), "HRV", hrvText],
    ["heart.fill", statusColor("heart"), T.rest, d.rhr == null ? dash : `${d.rhr} ${T.bpm}`],
    ["brain.head.profile", statusColor("warn"), T.stress, fmt(d.stress)],
    ["figure.stairs", statusColor("purple"), T.floors, d.floors == null ? dash : `${d.floors}/${fmt(d.floorGoal)}`],
    ["map.fill", themed("steps"), T.distance, fmtKm(d.distance)],
    ["flame.fill", themed("kcal"), T.totalKcal, d.kcalTotal == null ? dash : `${fmtInt(d.kcalTotal)} kcal`],
    ["lungs.fill", statusColor("info"), T.spo2, `${spo2Text} · ${fmt(d.respiration)} ${T.rpm}`],
  ];
  for (let i = 0; i < tiles.length; i += 2) {
    const r = w.addStack();
    r.spacing = 6;
    tile(r, ...tiles[i]);
    tile(r, ...tiles[i + 1]);
    if (i + 2 < tiles.length) w.addSpacer(5);
  }

  w.addSpacer();
  footer(w, d, stale);
  return w;
}

function buildCircular(d) {
  const w = new ListWidget();
  w.addAccessoryWidgetBackground = true;
  const s = w.addStack();
  s.addSpacer();
  s.addImage(activityRings(d, 62, { width: 7, gap: 2 }, true));
  s.addSpacer();
  return w;
}

function buildRectangular(d) {
  const w = new ListWidget();
  w.setPadding(2, 0, 2, 0);
  const track = new Color("#FFFFFF", 0.3);
  const row = (symbol, value, goal, text) => {
    const r = w.addStack();
    r.centerAlignContent();
    addSymbol(r, symbol, 11);
    r.addSpacer(4);
    r.addImage(barImage(ratio(value, goal), 52, 6, Color.white(), track));
    r.addSpacer(5);
    addText(r, text, Font.semiboldRoundedSystemFont(12));
    r.addSpacer();
    w.addSpacer(2);
  };
  row("figure.walk", d.steps, d.stepGoal, `${fmtK(d.steps)}/${fmtK(d.stepGoal)}`);
  row("flame.fill", d.kcalActive, PARAMS.kcalGoal, `${fmt(d.kcalActive)}/${PARAMS.kcalGoal}`);
  const intGoal = dailyIntensityGoal(d);
  row("bolt.heart.fill", d.intensityToday, intGoal, `${fmt(d.intensityToday)}/${fmt(intGoal)}′`);
  return w;
}

function buildInline(d) {
  const w = new ListWidget();
  w.addText(`👟${fmtK(d.steps)} 🔥${fmt(d.kcalActive)} ⏱${fmt(d.intensityToday)}′`);
  return w;
}

// ---------- Health widgets (parameter "salud" / "health") ----------

function hMetricRow(parent, symbol, label, value, color) {
  const row = parent.addStack();
  row.centerAlignContent();
  addSymbol(row, symbol, 13, color);
  row.addSpacer(6);
  addText(row, label, Font.mediumSystemFont(12), ink(0.6));
  row.addSpacer();
  addText(row, value, Font.semiboldRoundedSystemFont(13), ink());
}

function buildHealthMedium(d, stale, large = false) {
  const w = new ListWidget();
  homeBackground(w);
  w.setPadding(14, 14, 10, 14);
  const row = w.addStack();
  row.centerAlignContent();
  const left = row.addStack();
  left.layoutVertically();
  const ringSize = large ? 130 : 104;
  left.addImage(
    ringImage(d.bb, {
      size: ringSize,
      lineWidth: ringSize * 0.1,
      color: bbColor(d.bb, true),
      track: trackColor(),
      textColor: THEME ? drawn("ink") : bbColor(d.bb, true),
      label: "BODY BATTERY",
    }),
  );
  const range = left.addStack();
  range.size = new Size(ringSize, 0);
  range.addSpacer();
  addText(range, `${fmt(d.bbMin)} – ${fmt(d.bbMax)}`, Font.mediumSystemFont(10), ink(0.5));
  range.addSpacer();
  row.addSpacer(16);
  const right = row.addStack();
  right.layoutVertically();
  right.spacing = large ? 10 : 5;
  hMetricRow(
    right,
    "moon.zzz.fill",
    T.sleep,
    d.sleepScore == null ? dash : `${d.sleepScore} · ${fmtDuration(d.sleepSeconds)}`,
    scoreColor(d.sleepScore),
  );
  hMetricRow(
    right,
    "waveform.path.ecg",
    "HRV",
    d.hrv == null ? dash : `${d.hrv} ms · ${T.hrvStatus[d.hrvStatus] || dash}`,
    hrvColor(d.hrvStatus),
  );
  hMetricRow(right, "heart.fill", T.rest, d.rhr == null ? dash : `${d.rhr} ${T.bpm}`, statusColor("heart"));
  hMetricRow(right, "brain.head.profile", T.stress, fmt(d.stress), statusColor("warn"));
  const steps = d.steps == null ? dash : `${fmtK(d.steps)} / ${fmtK(d.stepGoal)}`;
  hMetricRow(right, "figure.walk", T.steps, steps, themed("steps"));
  if (large) {
    hMetricRow(
      right,
      "chart.line.uptrend.xyaxis",
      T.weeklyHrv,
      d.hrvWeekly == null ? dash : `${d.hrvWeekly} ms`,
      hrvColor(d.hrvStatus),
    );
    hMetricRow(
      right,
      "bed.double.fill",
      T.sleepQuality,
      T.sleepQual[d.sleepQualifier] || dash,
      scoreColor(d.sleepScore),
    );
  }
  w.addSpacer();
  footer(w, d, stale);
  return w;
}

function buildHealthSmall(d, stale) {
  const w = new ListWidget();
  homeBackground(w);
  w.setPadding(10, 10, 8, 10);
  const top = w.addStack();
  top.addSpacer();
  top.addImage(
    ringImage(d.bb, {
      size: 86,
      lineWidth: 9,
      color: bbColor(d.bb, true),
      track: trackColor(),
      textColor: THEME ? drawn("ink") : bbColor(d.bb, true),
      label: "BATTERY",
    }),
  );
  top.addSpacer();
  w.addSpacer(6);
  const line = w.addStack();
  line.centerAlignContent();
  line.addSpacer();
  addSymbol(line, "moon.zzz.fill", 11, scoreColor(d.sleepScore));
  line.addSpacer(3);
  addText(line, fmt(d.sleepScore), Font.semiboldRoundedSystemFont(13), ink());
  line.addSpacer(10);
  addSymbol(line, "waveform.path.ecg", 11, hrvColor(d.hrvStatus));
  line.addSpacer(3);
  addText(line, fmt(d.hrv), Font.semiboldRoundedSystemFont(13), ink());
  line.addSpacer();
  w.addSpacer();
  footer(w, d, stale);
  return w;
}

function buildHealthCircular(d) {
  const w = new ListWidget();
  w.addAccessoryWidgetBackground = true;
  const s = w.addStack();
  s.addSpacer();
  s.addImage(
    ringImage(d.bb, {
      size: 60,
      lineWidth: 6,
      color: Color.white(),
      track: new Color("#FFFFFF", 0.25),
      textColor: Color.white(),
      label: null,
    }),
  );
  s.addSpacer();
  return w;
}

function buildHealthRectangular(d) {
  const w = new ListWidget();
  const font = Font.semiboldRoundedSystemFont(14);
  const line = (items) => {
    const l = w.addStack();
    l.centerAlignContent();
    items.forEach(([sym, text], i) => {
      if (i) l.addSpacer(10);
      addSymbol(l, sym, 12);
      l.addSpacer(3);
      addText(l, text, font);
    });
    l.addSpacer();
  };
  line([
    ["bolt.fill", fmt(d.bb)],
    ["moon.zzz.fill", fmt(d.sleepScore)],
    ["brain.head.profile", fmt(d.stress)],
  ]);
  line([["waveform.path.ecg", d.hrv == null ? `HRV ${dash}` : `HRV ${d.hrv} · ${T.hrvStatus[d.hrvStatus] || dash}`]]);
  line([
    ["figure.walk", fmtK(d.steps)],
    ["heart.fill", fmt(d.rhr)],
  ]);
  return w;
}

function buildMessage(message) {
  const w = new ListWidget();
  const accessory = (config.widgetFamily || "").startsWith("accessory");
  if (!accessory) homeBackground(w);
  addText(w, accessory ? "Garmin ⚠︎" : "Garmin Health", Font.boldSystemFont(13), accessory ? Color.white() : ink());
  const t = w.addText(message);
  t.font = Font.systemFont(11);
  t.textColor = accessory ? new Color("#FFFFFF", 0.7) : ink(0.7);
  return w;
}

function build(family, d, stale, health = PARAMS.health) {
  if (health) {
    switch (family) {
      case "small":
        return buildHealthSmall(d, stale);
      case "large":
      case "extraLarge":
        return buildHealthMedium(d, stale, true);
      case "accessoryCircular":
        return buildHealthCircular(d);
      case "accessoryRectangular":
        return buildHealthRectangular(d);
      case "accessoryInline": {
        const w = new ListWidget();
        w.addText(healthLine(d));
        return w;
      }
      default:
        return buildHealthMedium(d, stale);
    }
  }
  switch (family) {
    case "small":
      return buildSmall(d, stale);
    case "large":
    case "extraLarge":
      return buildLarge(d, stale);
    case "accessoryCircular":
      return buildCircular(d);
    case "accessoryRectangular":
      return buildRectangular(d);
    case "accessoryInline":
      return buildInline(d);
    default:
      return buildMedium(d, stale);
  }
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

async function preview(family, health = false) {
  const { data, stale, error } = await loadData();
  if (!data) return buildMessage(`Error: ${error}`).presentMedium();
  if (error) console.warn(`${T.usingCache}: ${error}`);
  const w = build(family, data, stale, health);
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
    [T.pHealth, () => preview("medium", true)],
    [
      T.viewData,
      async () => {
        const { data, error } = await loadData();
        const shown = data ? { ...data, bbSeries: `${(data.bbSeries || []).length} points` } : data;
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
    const { data, stale, error } = await loadData();
    widget = data ? build(config.widgetFamily, data, stale) : buildMessage(error);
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
