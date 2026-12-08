// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: teal; icon-glyph: sf:wand.and.stars;
// Garmin Health widget for Scriptable
// https://github.com/diegoberges/garmin-health-widget
//
// One script for every size: Home Screen (small, medium, large) and Lock Screen
// (circular, rectangular, inline). Reads the Garmin Connect Personal API directly;
// the API key is stored in the iOS Keychain through Scriptable, never in this file.

const BASE = "https://personal.connectapi.garmin.com";
const TOKEN_PATH = "/personalapitoken-service/personal-api/personal-api-key/token";
const KEY_ID = "garmin_health_api_key";
const TOKEN_ID = "garmin_health_token";
const CACHE_FILE = "garmin-health-cache.json";
const REFRESH_MINUTES = 15;
const VERSION = "1.2.0";
const SOURCE_URL =
  "https://raw.githubusercontent.com/diegoberges/garmin-health-widget/main/scriptable/Garmin%20Health.js";

// ---------- Language (Spanish or English, from the iPhone's language) ----------

const LANG = String(Device.language() || "en").toLowerCase().startsWith("es") ? "es" : "en";
const T = {
  es: {
    keyTitle: "Clave de Garmin",
    keyMessage: "Pega tu Personal API Key (Garmin Connect web → Settings → Personal API Key).\nSe guarda en el Keychain del iPhone.",
    save: "Guardar", cancel: "Cancelar", close: "Cerrar",
    sleep: "Sueño", rest: "Reposo", stress: "Estrés", steps: "Pasos", weeklyHrv: "HRV semanal", sleepQuality: "Calidad sueño",
    bpm: "lpm", decimal: ",",
    hrvStatus: { BALANCED: "Equilibrada", UNBALANCED: "Desequil.", LOW: "Baja", POOR: "Deficiente" },
    sleepQual: { EXCELLENT: "Excelente", GOOD: "Bueno", FAIR: "Aceptable", POOR: "Malo" },
    retrying: "reintentando", usingCache: "Usando caché",
    updateFailed: "No se pudo actualizar", upToDate: "Ya tienes la última versión", updated: "Actualizado",
    installed: (r, v) => `Instalada: ${r} (antes: ${v})`,
    pMedium: "Vista previa: mediano", pSmall: "Vista previa: pequeño", pLarge: "Vista previa: grande",
    pCircular: "Vista previa: bloqueo circular", pRect: "Vista previa: bloqueo rectangular", pInline: "Vista previa: bloqueo en línea",
    viewData: "Ver datos (JSON)", cacheError: (e) => `Caché (error: ${e})`, currentData: "Datos actuales",
    changeKey: "Cambiar clave", checkUpdate: "Buscar actualización",
    openToSetKey: "Abre el script en Scriptable para poner tu clave.",
  },
  en: {
    keyTitle: "Garmin key",
    keyMessage: "Paste your Personal API Key (Garmin Connect web → Settings → Personal API Key).\nIt is stored in the iPhone Keychain.",
    save: "Save", cancel: "Cancel", close: "Close",
    sleep: "Sleep", rest: "Resting", stress: "Stress", steps: "Steps", weeklyHrv: "Weekly HRV", sleepQuality: "Sleep quality",
    bpm: "bpm", decimal: ".",
    hrvStatus: { BALANCED: "Balanced", UNBALANCED: "Unbalanced", LOW: "Low", POOR: "Poor" },
    sleepQual: { EXCELLENT: "Excellent", GOOD: "Good", FAIR: "Fair", POOR: "Poor" },
    retrying: "retrying", usingCache: "Using cache",
    updateFailed: "Update failed", upToDate: "You already have the latest version", updated: "Updated",
    installed: (r, v) => `Installed: ${r} (was: ${v})`,
    pMedium: "Preview: medium", pSmall: "Preview: small", pLarge: "Preview: large",
    pCircular: "Preview: Lock Screen circular", pRect: "Preview: Lock Screen rectangular", pInline: "Preview: Lock Screen inline",
    viewData: "View data (JSON)", cacheError: (e) => `Cache (error: ${e})`, currentData: "Current data",
    changeKey: "Change key", checkUpdate: "Check for update",
    openToSetKey: "Open the script in Scriptable to add your key.",
  },
}[LANG];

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
  if (!force && Keychain.contains(TOKEN_ID)) {
    const t = JSON.parse(Keychain.get(TOKEN_ID));
    if (t.exp * 1000 - Date.now() > 60 * 60 * 1000) return t.token;
  }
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

// One request with a timeout, retrying once on 5xx (Garmin's gateway sometimes times out).
async function send(url, { method = "GET", headers = {}, body = null } = {}, attempt = 1) {
  const req = new Request(url);
  req.method = method;
  req.headers = headers;
  req.timeoutInterval = 20;
  if (body !== null) req.body = body;
  const text = await req.loadString();
  const status = req.response.statusCode;
  if (status >= 500 && attempt < 2) {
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

async function fetchData() {
  const today = ymd(new Date());
  const yesterday = ymd(new Date(Date.now() - 86400000));

  // Sequential on purpose: the first call obtains and caches the token, the rest reuse it.
  const summaries = await api(`/usersummary-service/v2/dailysummaries?startDate=${yesterday}&endDate=${today}`);
  const sleep = await api(`/sleep-service/sleep/dailySleep?date=${today}`).catch((e) => (console.warn(e.message), null));
  const hrv = await api(`/hrv-service/hrv/${today}`).catch((e) => (console.warn(e.message), null));

  // Most recent day that already has Body Battery data (early morning it may still be yesterday).
  const days = (summaries && summaries.data) || [];
  const day = [...days].reverse().find((d) => d.bodyBattery && d.bodyBattery.latestValue != null) || days[days.length - 1] || {};
  const bb = day.bodyBattery || {};
  const steps = (day.movement && day.movement.steps) || {};
  const hrvSum = (hrv && hrv.hrvSummary) || {};
  const sleepOverall = (sleep && sleep.sleepScores && sleep.sleepScores.overall) || {};
  const syncedAt = day.wellnessChronology && day.wellnessChronology.endTimestampLocal;

  return {
    bb: bb.latestValue ?? null,
    bbMin: bb.minValue ?? null,
    bbMax: bb.maxValue ?? null,
    stress: (day.stress && day.stress.avgLevel) ?? null,
    steps: steps.value ?? null,
    stepGoal: steps.goal ?? null,
    rhr: (day.heartRate && day.heartRate.restingValue) ?? null,
    sleepScore: sleepOverall.value ?? null,
    sleepQualifier: sleepOverall.qualifierKey ?? null,
    sleepSeconds: (sleep && sleep.sleepTimeSeconds) ?? null,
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

function fmtSteps(n) {
  if (n == null) return dash;
  return n >= 1000 ? (n / 1000).toFixed(1).replace(".", T.decimal) + "k" : String(n);
}

function fmtDuration(sec) {
  if (sec == null) return dash;
  const h = Math.floor(sec / 3600);
  const m = Math.round((sec % 3600) / 60);
  return `${h}h${String(m).padStart(2, "0")}`;
}

const HRV_STATUS = T.hrvStatus;
const SLEEP_QUAL = T.sleepQual;

function bbColor(v) {
  if (v == null) return Color.gray();
  if (v >= 75) return new Color("#34C759");
  if (v >= 50) return new Color("#A4D65E");
  if (v >= 25) return new Color("#FF9F0A");
  return new Color("#FF453A");
}

function hrvColor(s) {
  return { BALANCED: new Color("#34C759"), UNBALANCED: new Color("#FF9F0A"), LOW: new Color("#FF9F0A"), POOR: new Color("#FF453A") }[s] || Color.gray();
}

function scoreColor(v) {
  if (v == null) return Color.gray();
  if (v >= 80) return new Color("#34C759");
  if (v >= 60) return new Color("#64D2FF");
  if (v >= 40) return new Color("#FF9F0A");
  return new Color("#FF453A");
}

// ---------- Drawing ----------

function ringImage(value, { size, lineWidth, color, track, textColor, label }) {
  const ctx = new DrawContext();
  ctx.size = new Size(size, size);
  ctx.opaque = false;
  ctx.respectScreenScale = true;
  const c = size / 2;
  const r = c - lineWidth / 2 - 1;

  const arc = (fromDeg, toDeg, col) => {
    const path = new Path();
    const pts = [];
    for (let d = fromDeg; d <= toDeg; d += 2) {
      const rad = ((d - 90) * Math.PI) / 180;
      pts.push(new Point(c + r * Math.cos(rad), c + r * Math.sin(rad)));
    }
    if (pts.length < 2) return;
    path.addLines(pts);
    ctx.addPath(path);
    ctx.setStrokeColor(col);
    ctx.setLineWidth(lineWidth);
    ctx.strokePath();
  };

  arc(0, 360, track);
  if (value != null && value > 0) arc(0, Math.max(2, (360 * Math.min(value, 100)) / 100), color);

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

function addSymbol(stack, name, size, color) {
  const img = stack.addImage(SFSymbol.named(name).image);
  img.imageSize = new Size(size, size);
  if (color) img.tintColor = color;
  return img;
}

function addText(stack, text, font, color) {
  const t = stack.addText(text);
  t.font = font;
  if (color) t.textColor = color;
  t.lineLimit = 1;
  return t;
}

function metricRow(parent, symbol, label, value, color) {
  const row = parent.addStack();
  row.centerAlignContent();
  addSymbol(row, symbol, 13, color);
  row.addSpacer(6);
  addText(row, label, Font.mediumSystemFont(12), new Color("#FFFFFF", 0.6));
  row.addSpacer();
  addText(row, value, Font.semiboldRoundedSystemFont(13), Color.white());
}

function homeBackground(w) {
  const g = new LinearGradient();
  g.colors = [new Color("#1C1C1E"), new Color("#0B0B0C")];
  g.locations = [0, 1];
  w.backgroundGradient = g;
}

function footer(w, d, stale) {
  const f = w.addStack();
  f.addSpacer();
  const text = (stale ? "⚠︎ " : "") + `Sync ${d.syncedAt || dash}`;
  addText(f, text, Font.mediumSystemFont(10), new Color("#FFFFFF", stale ? 0.7 : 0.4));
}

// ---------- Widgets ----------

function buildMedium(d, stale, large = false) {
  const w = new ListWidget();
  homeBackground(w);
  w.setPadding(14, 14, 10, 14);

  const row = w.addStack();
  row.centerAlignContent();

  const left = row.addStack();
  left.layoutVertically();
  left.centerAlignContent();
  const ringSize = large ? 130 : 104;
  left.addImage(
    ringImage(d.bb, {
      size: ringSize, lineWidth: ringSize * 0.1, color: bbColor(d.bb),
      track: new Color("#FFFFFF", 0.12), textColor: Color.white(), label: "BODY BATTERY",
    })
  );
  const range = left.addStack();
  range.size = new Size(ringSize, 0);
  range.addSpacer();
  addText(range, `${fmt(d.bbMin)} – ${fmt(d.bbMax)}`, Font.mediumSystemFont(10), new Color("#FFFFFF", 0.5));
  range.addSpacer();

  row.addSpacer(16);

  const right = row.addStack();
  right.layoutVertically();
  right.spacing = large ? 10 : 5;
  const sleepText = d.sleepScore == null ? dash : `${d.sleepScore} · ${fmtDuration(d.sleepSeconds)}`;
  metricRow(right, "moon.zzz.fill", T.sleep, sleepText, scoreColor(d.sleepScore));
  const hrvText = d.hrv == null ? dash : `${d.hrv} ms · ${HRV_STATUS[d.hrvStatus] || dash}`;
  metricRow(right, "waveform.path.ecg", "HRV", hrvText, hrvColor(d.hrvStatus));
  metricRow(right, "heart.fill", T.rest, d.rhr == null ? dash : `${d.rhr} ${T.bpm}`, new Color("#FF375F"));
  metricRow(right, "brain.head.profile", T.stress, fmt(d.stress), new Color("#FF9F0A"));
  const stepsText = d.steps == null ? dash : `${fmtSteps(d.steps)} / ${fmtSteps(d.stepGoal)}`;
  metricRow(right, "figure.walk", T.steps, stepsText, new Color("#64D2FF"));
  if (large) {
    metricRow(right, "chart.line.uptrend.xyaxis", T.weeklyHrv, d.hrvWeekly == null ? dash : `${d.hrvWeekly} ms`, hrvColor(d.hrvStatus));
    metricRow(right, "bed.double.fill", T.sleepQuality, SLEEP_QUAL[d.sleepQualifier] || dash, scoreColor(d.sleepScore));
  }

  w.addSpacer();
  footer(w, d, stale);
  return w;
}

function buildSmall(d, stale) {
  const w = new ListWidget();
  homeBackground(w);
  w.setPadding(10, 10, 8, 10);

  const top = w.addStack();
  top.addSpacer();
  top.addImage(
    ringImage(d.bb, {
      size: 86, lineWidth: 9, color: bbColor(d.bb),
      track: new Color("#FFFFFF", 0.12), textColor: Color.white(), label: "BATTERY",
    })
  );
  top.addSpacer();
  w.addSpacer(6);

  const line = w.addStack();
  line.centerAlignContent();
  line.addSpacer();
  addSymbol(line, "moon.zzz.fill", 11, scoreColor(d.sleepScore));
  line.addSpacer(3);
  addText(line, fmt(d.sleepScore), Font.semiboldRoundedSystemFont(13), Color.white());
  line.addSpacer(10);
  addSymbol(line, "waveform.path.ecg", 11, hrvColor(d.hrvStatus));
  line.addSpacer(3);
  addText(line, fmt(d.hrv), Font.semiboldRoundedSystemFont(13), Color.white());
  line.addSpacer();

  w.addSpacer();
  footer(w, d, stale);
  return w;
}

function buildCircular(d) {
  const w = new ListWidget();
  w.addAccessoryWidgetBackground = true;
  const s = w.addStack();
  s.addSpacer();
  s.addImage(
    ringImage(d.bb, {
      size: 60, lineWidth: 6, color: Color.white(),
      track: new Color("#FFFFFF", 0.25), textColor: Color.white(), label: null,
    })
  );
  s.addSpacer();
  return w;
}

function buildRectangular(d) {
  const w = new ListWidget();
  const font = Font.semiboldRoundedSystemFont(14);

  const l1 = w.addStack();
  l1.centerAlignContent();
  addSymbol(l1, "bolt.fill", 12);
  l1.addSpacer(3);
  addText(l1, fmt(d.bb), font);
  l1.addSpacer(10);
  addSymbol(l1, "moon.zzz.fill", 12);
  l1.addSpacer(3);
  addText(l1, fmt(d.sleepScore), font);
  l1.addSpacer(10);
  addSymbol(l1, "brain.head.profile", 12);
  l1.addSpacer(3);
  addText(l1, fmt(d.stress), font);
  l1.addSpacer();

  const l2 = w.addStack();
  l2.centerAlignContent();
  addSymbol(l2, "waveform.path.ecg", 12);
  l2.addSpacer(3);
  addText(l2, d.hrv == null ? `HRV ${dash}` : `HRV ${d.hrv} · ${HRV_STATUS[d.hrvStatus] || dash}`, font);
  l2.addSpacer();

  const l3 = w.addStack();
  l3.centerAlignContent();
  addSymbol(l3, "figure.walk", 12);
  l3.addSpacer(3);
  addText(l3, fmtSteps(d.steps), font);
  l3.addSpacer(10);
  addSymbol(l3, "heart.fill", 12);
  l3.addSpacer(3);
  addText(l3, fmt(d.rhr), font);
  l3.addSpacer();
  return w;
}

function buildInline(d) {
  const w = new ListWidget();
  w.addText(`⚡${fmt(d.bb)}  ☾${fmt(d.sleepScore)}  HRV ${fmt(d.hrv)}`);
  return w;
}

function buildMessage(message) {
  const w = new ListWidget();
  const accessory = (config.widgetFamily || "").startsWith("accessory");
  if (!accessory) homeBackground(w);
  addText(w, accessory ? "Garmin ⚠︎" : "Garmin Health", Font.boldSystemFont(13), Color.white());
  const t = w.addText(message);
  t.font = Font.systemFont(11);
  t.textColor = new Color("#FFFFFF", 0.7);
  return w;
}

function build(family, d, stale) {
  switch (family) {
    case "small": return buildSmall(d, stale);
    case "large":
    case "extraLarge": return buildMedium(d, stale, true);
    case "accessoryCircular": return buildCircular(d);
    case "accessoryRectangular": return buildRectangular(d);
    case "accessoryInline": return buildInline(d);
    default: return buildMedium(d, stale);
  }
}

// ---------- Main ----------

async function preview(family) {
  const { data, stale, error } = await loadData();
  if (!data) return buildMessage(`Error: ${error}`).presentMedium();
  if (error) console.warn(`${T.usingCache}: ${error}`);
  const w = build(family, data, stale);
  const present = {
    small: () => w.presentSmall(),
    medium: () => w.presentMedium(),
    large: () => w.presentLarge(),
    accessoryCircular: () => w.presentAccessoryCircular && w.presentAccessoryCircular(),
    accessoryRectangular: () => w.presentAccessoryRectangular && w.presentAccessoryRectangular(),
    accessoryInline: () => w.presentAccessoryInline && w.presentAccessoryInline(),
  }[family];
  await present();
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
    } catch (e) {
      // iCloud disabled for Scriptable: scripts live in local storage
    }
    fm.writeString(fm.joinPath(fm.documentsDirectory(), fileName), code);
    a.title = remote === VERSION ? T.upToDate : T.updated;
    a.message = T.installed(remote, VERSION);
  }
  a.addAction("OK");
  await a.present();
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
    [T.viewData, async () => {
      const { data, error } = await loadData();
      const a = new Alert();
      a.title = error ? T.cacheError(error) : T.currentData;
      a.message = JSON.stringify(data, null, 1);
      a.addAction("OK");
      await a.present();
    }],
    [T.changeKey, () => askForKey()],
    [T.checkUpdate, () => updateScript()],
  ];
  const a = new Alert();
  a.title = "Garmin Health";
  a.message = `v${VERSION}`;
  options.forEach(([label]) => a.addAction(label));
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
