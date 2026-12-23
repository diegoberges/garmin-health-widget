<div align="center">

[Español](README.md) · **English**

# ⚡ Garmin Health Widget

**Your Garmin data in iPhone widgets: Home Screen and Lock Screen.**

Steps · Calories · Intensity minutes · Body Battery · Sleep · HRV

Free · No Apple developer account · No server · Official Garmin API

[**🌐 Website & guide**](https://garmin-health-widget.vercel.app/en) · [Install](#install) · [Data](#data-available-from-the-personal-api) · [FAQ](#faq)

<img src="web/preview-en.png" alt="Garmin Health Widget website: the headline beside six example widgets that fill up like tanks" width="720">

</div>

---

## What is it?

Garmin Connect has no iOS widgets. This project adds them with **a single [Scriptable](https://scriptable.app) script** (a free app) that reads your data through **Garmin's official [Personal API](https://developer.garmin.com/gc-developer-program/personal/personal-api)**. It runs entirely on your iPhone: no server, no developer account, nothing to re-sign every 7 days.

**Each card is a tank that fills up**: the level is how much of today's goal you have done and, once you meet it, the whole card turns green.
- **Activity:** steps, active calories and today's intensity minutes, each against its goal for the day. The intensity one is a seventh of your weekly Garmin goal.
- **Body metrics:** the green zone is what is normal for you and the line is today. A single-metric small card also gives your range in figures, e.g. "Low, Normal 50–56".
- **Colour means status, and nothing else has colour.** Grey: how far you are. Green: goal met, or in your normal range. Amber: worth a look. The arrow and the word give the direction; the colour says whether it matters (a low resting heart rate is green, a low HRV amber).
- **Your normal range** is your average of the last 28 days ± 1.5 standard deviations, with a minimum width per metric. HRV uses Garmin's own range and sleep, its rating (Excellent, Good, Fair, Poor).

| Widget | Where | Shows |
|---|---|---|
| Circular | 🔒 Lock Screen | One tank with its symbol and figure: steps (with `calories`, `min`, `health` or a metric, the one for that view) |
| Rectangular | 🔒 Lock Screen | Three tanks, each with its symbol and figure: steps, active calories and today's intensity minutes (with `health`: Body Battery, sleep and HRV) |
| Inline | 🔒 Above the clock | `7,643 · 320 kcal · 27 min` (today's steps, active calories and intensity minutes) |
| Small | 🏠 Home Screen | Today's steps and % of the goal |
| Medium | 🏠 Home Screen | Steps, active calories and today's intensity minutes, in three tanks |
| Large | 🏠 Home Screen | The three tanks and the steps of the last 7 days, with the days that met the goal in green |

With the `health` parameter, the medium is the Body Battery card (figure, last night's charge against your normal nights and, behind them, the level through the day) and the large sums it up in a sentence, e.g. "You slept well. Body Battery 72%. Watch your stress.", with sleep, HRV, resting heart rate, stress, respiration and blood oxygen below, the ones to look at first. Every card shows the last sync time: with **⚠︎** in amber when it shows saved data, and with no time and "Not synced today" when the watch has not synced yet.

The widget text is shown in Spanish or English depending on your iPhone's language.

### Widget parameter (optional)

Touch and hold the widget → *Edit Widget* → *Parameter*. Words work in English or Spanish:

| Parameter | Effect |
|---|---|
| *(nothing)* | Activity: steps, active calories and today's intensity minutes |
| `steps`, `calories` or `intensity` | That activity metric on the small and circular widgets (`min` also works). The small `intensity` card adds this week's total. On the rectangular one, `min` orders the tanks as calories, minutes and steps |
| `health` (or `salud`) | Body Battery; the large sums up how you are in a sentence and shows every body metric |
| `metrics` | Several body metrics on one card |
| `resting`, `hrv`, `sleep`, `battery`, `resp`, `spo2` or `stress` | A single body metric on the small and circular widgets |
| `kcal=600` | Active-calorie goal. Garmin has none; default 500. |
| `theme=white` or `theme=black` (or `tema=blanco\|negro`) | Fixed theme. Without it, the widget follows the iPhone's light or dark mode |

You can combine them: `health, kcal=600, theme=white`. Add several small cards, each with its own metric.

### Themes

| Theme | Background | Green (normal) | Amber (worth a look) | Tank: met / level |
|---|---|---|---|---|
| `black` | `#1C212B` → `#161A22` | `#3DDC84` | `#FFB224` | `#17804A` / white at 13% |
| `white` | `#FFFFFF` → `#F4F6F9` | `#1F9D55` | `#D98A00` | `#17804A` / `#12161D` at 10% |

Without a fixed theme, the background, text and chips follow the iPhone's mode. Tanks and charts are images and cannot switch on their own, so they use greys (`#8A94A6`) and mid-tone greens and ambers that read on both backgrounds. The website mockups use the same palette.

## Requirements

- ⌚ A Garmin watch that syncs with Garmin Connect. Available metrics depend on the model.
- 📱 iPhone on **iOS 16** or later (needed for Lock Screen widgets).
- 🧩 [Scriptable](https://apps.apple.com/app/scriptable/id1405459188), free.
- 🔑 A Garmin **Personal API Key**: free, no approval needed.

## Install

### 1. Install Scriptable

From the [App Store](https://apps.apple.com/app/scriptable/id1405459188).

### 2. Install the widget

In Scriptable tap **+**, paste this installer ([`scriptable/install.js`](scriptable/install.js)) and tap **▶︎**:

```javascript
const url = "https://raw.githubusercontent.com/diegoberges/garmin-health-widget/main/scriptable/Garmin%20Health.js";
const req = new Request(url);
const code = await req.loadString().catch(() => "");
const es = String(Device.language()).toLowerCase().startsWith("es");
const a = new Alert();
if (req.response?.statusCode === 200 && code.includes("Garmin Health widget")) {
  let fm = FileManager.local();
  try { fm = FileManager.iCloud(); fm.documentsDirectory(); } catch { fm = FileManager.local(); }
  fm.writeString(fm.joinPath(fm.documentsDirectory(), "Garmin Health.js"), code);
  a.title = es ? "Instalado ✅" : "Installed ✅";
  a.message = es
    ? "Crea tu clave en Garmin Connect (paso 3) y luego abre «Garmin Health» con ▶️."
    : "Create your key in Garmin Connect (step 3), then open “Garmin Health” and tap ▶️.";
} else {
  a.title = es ? "No se ha instalado" : "Not installed";
  a.message = es
    ? "No se ha podido descargar el widget. Comprueba la conexión y vuelve a ejecutar el instalador."
    : "The widget couldn't be downloaded. Check your connection and run the installer again.";
}
a.addAction("OK");
await a.present();
```

It downloads the widget and saves it as **Garmin Health**. You can delete the installer afterwards.

When you see **Installed ✅**, create your key (step 3) before opening the script.

<details>
<summary>Manual install</summary>

Copy the contents of [`scriptable/Garmin Health.js`](scriptable/Garmin%20Health.js) into a new Scriptable script named *Garmin Health*, or **copy** (don't move) the file into `iCloud Drive/Scriptable/`.

</details>

### 3. Create your Personal API Key

Open [Garmin Connect → Settings → Personal API Key](https://connect.garmin.com/app/settings/personalApiToken) in Safari on your iPhone or in a browser on your computer. Accept the terms, choose an expiration (**1 year** recommended) and tap *Create*.

> ⚠️ The key is **shown only once**: copy it, leave that tab open or note down its last 4 characters (in step 4 the script shows them to you) and paste it in step 4 before you copy anything else. If you create it on your computer, send it to your iPhone (AirDrop, Notes or the Passwords app). If you lose it, create another one.

### 4. Add your key

Open **Garmin Health** in Scriptable and tap **▶︎**. Paste your key and tap *Save*: it is stored in the **iPhone Keychain**, not in the script.

Once saved, the script tells you how the key ends: it must end like the one you copied. Then the menu appears: tap **Preview: medium** and, if you see today's data (or *Not synced today*, if your watch hasn't synced yet), the key works. If it says *Key not accepted* when you open the preview, usually the key wasn't copied whole: if you still have it, tap *Change key* and paste it again; if not, create another.

The script's menu offers:
- A preview of each size
- View data (JSON)
- Change key
- Check for update

### 5. Add the widget

- **Home Screen:** touch and hold an empty area → *Edit* → *Add Widget* → Scriptable → pick a size.
- **Lock Screen:** touch and hold the Lock Screen → *Customize* → *Lock Screen* → tap the widget area → Scriptable.
- Then tap the widget in edit mode and under **Script** choose **Garmin Health**.

## How it works

```
⌚ Watch ──sync──► ☁️ Garmin Connect ──Personal API──► 🧩 Scriptable (iPhone) ──► widget
```

1. The **Personal API Key** is exchanged for a **24-hour token** (`POST /personalapitoken-service/.../token` with `Authorization: ApiKey …`). The token is cached in the Keychain and renewed automatically.
2. The widget makes four requests (`Authorization: Bearer …`):
   - **Daily summaries for the last 28 days:** steps, calories, intensity minutes, Body Battery, stress, resting heart rate, SpO2 and respiration. Your normal range and the charts come from them.
   - **Sleep for the last 14 days** (score, rating and duration).
   - **HRV for the last 14 days**, with Garmin's own range.
   - **Today's Body Battery series**, for the curve.
3. **Refresh:**
   - It asks iOS to refresh every 15 min, though iOS decides when.
   - The time at the top right of each card is the time of the latest data Garmin has, which depends on when your watch syncs.
4. **Errors:**
   - If the API fails, it shows the last saved data with **⚠︎**. If Garmin rejects the key (expired or deleted), it does not: it says so and points you to *Change key*.
   - On 5xx errors it retries up to 3 times.
   - If Garmin's token server fails (it sometimes does), it reuses the previous token while it is still valid.

**Privacy:** the key and token are stored only in your iPhone's Keychain. Your data goes from Garmin to your iPhone and nowhere else.

## Data available from the Personal API

Checked on 2026-12-08 with `explore/explore.py`. Base URL: `https://personal.connectapi.garmin.com`.

| Metric | Endpoint | Useful fields |
|---|---|---|
| 🔋 Body Battery (current, min/max, charged/drained) | `GET /usersummary-service/v2/dailysummaries?startDate=&endDate=` | `bodyBattery.latestValue`, `minValue`, `maxValue`, `chargedValue`, `drainedValue`, `dynamicFeedbackEvent` |
| 🔋 Body Battery (daily series) | `GET /wellness-service/wellness/bodyBattery/reports/daily?startDate=&endDate=` | `bodyBatteryValuesArray` → `[timestamp, level]` |
| 😴 Sleep (score, duration, stages) | `GET /sleep-service/sleep/dailySleep?date=` | `sleepScores.overall.value`, `sleepTimeSeconds`, `sleepScoreFeedback`, `sleepNeed` |
| 😴 Sleep (history) | `GET /sleep-service/sleep/dailySleepSummariesByDate?startDate=&endDate=` | same, per day |
| 💓 HRV (last night, weekly average, status) | `GET /hrv-service/hrv/{date}` | `hrvSummary.lastNightAvg`, `weeklyAvg`, `status`, `baseline` |
| 💓 HRV (history) | `GET /hrv-service/hrv/daily/{start}/{end}` | `hrvSummaries[]` |
| ❤️ Heart rate (resting, min/max, series) | `GET /wellness-service/wellness/dailyHeartRate?date=` | `restingHeartRate`, `lastSevenDaysAvgRestingHeartRate`, `heartRateValues` |
| 😰 Stress | `GET /usersummary-service/stats/stress/daily/{start}/{end}` | `values.overallStressLevel` and time per level |
| 👟 Steps and distance | `GET /usersummary-service/stats/steps/daily/{start}/{end}` | `totalSteps`, `stepGoal`, `totalDistance` |
| 🏃 VO2 max | `GET /metrics-service/metrics/maxmet/daily/{start}/{end}` | `generic.vo2MaxPreciseValue`, `cycling` |
| 🫁 SpO2 | `GET /wellness-service/wellness/daily/spo2acclimation/{date}` | `averageSpO2` |
| 🎂 Fitness age | `GET /fitnessage-service/fitnessage/v2/{date}` | `fitnessAge`, `chronologicalAge` |
| ⚖️ Weight | `GET /weight-service/weight/range/{start}/{end}?includeAll=true` | `dailyWeightSummaries` |
| 💧 Hydration | `GET /usersummary-service/stats/hydration/daily/{start}/{end}` | only if you log it in Garmin Connect |
| 📋 Full daily summary | `GET /usersummary-service/v2/dailysummaries?startDate=&endDate=` | `movement`, `calories`, `heartRate`, `intensityMinutes`, `stress`, `bodyBattery`, `respiration`, `pulseOx` |

Also available: activities (list, details and .FIT download), heart rate zones, menstrual cycle and nutrition. Full list in the [official client](https://github.com/garmin/connect-personal-api-python#endpoint-wrappers) and the [Swagger docs](https://developer.garmin.com/gc-developer-program/personal/swagger-docs/).

**Not available** (404): Training Readiness, Training Status, Endurance Score.

**Freshness:** data arrives when your watch syncs with the Garmin Connect app; it is not real time.

### curl example

```shell
# 1. Exchange the key for a token (valid 24 h)
TOKEN=$(curl -s -X POST \
  -H "Authorization: ApiKey $GARMIN_API_KEY" \
  https://personal.connectapi.garmin.com/personalapitoken-service/personal-api/personal-api-key/token)

# 2. Get today's summary
curl -s -H "Authorization: Bearer $TOKEN" \
  "https://personal.connectapi.garmin.com/usersummary-service/v2/dailysummaries?startDate=$(date +%F)&endDate=$(date +%F)" \
  | jq '.data[0].bodyBattery.latestValue'
```

## Explore the API

[`explore/explore.py`](explore/explore.py) uses only the Python standard library. It gets a token, tries every endpoint above and shows which ones return data. Use it to debug or to check whether Garmin has added new metrics.

```shell
echo "GARMIN_API_KEY=your-key" > .env    # ignored by .gitignore
python3 explore/explore.py               # today
python3 explore/explore.py 2026-12-01    # another date
```

- The token is cached in `secrets/token.json` and responses are saved to `data/`. Both folders are ignored by `.gitignore`.
- If you get `CERTIFICATE_VERIFY_FAILED` with the python.org Python on macOS, run `Install Certificates.command` or use `SSL_CERT_FILE=/etc/ssl/cert.pem python3 explore/explore.py`.

## Customize

Everything lives in [`scriptable/Garmin Health.js`](scriptable/Garmin%20Health.js):

| What | Where |
|---|---|
| Refresh interval | `REFRESH_MINUTES` |
| Default active-calorie goal | `DEFAULT_KCAL_GOAL` (or the `kcal=` parameter) |
| Theme and chart colours | `THEMES` (fixed themes) and `AUTO_DRAWN` (charts in the automatic theme) |
| Metrics fetched | `fetchData()`. Add endpoints from the data table. |
| Normal range and status | `normalBand()`, `judge()`, `MIN_HALF` (minimum width) and `BAD_DIR` (which direction is bad) |
| Text and languages | The `T` object (`es` and `en`) |
| Layout of each size | `build()` picks the card: `buildActivity…()`, `buildSingle()`, `buildBB…()`, `buildMetrics…()`, `buildHealthLarge()` and the Lock Screen ones |

> If you modify the script, *Check for update* will overwrite it with the GitHub version.

## FAQ

<details><summary><b>Does it cost anything?</b></summary>

No. Scriptable is free, the Personal API is free for personal use and there is no server.
</details>

<details><summary><b>Do I need an Apple developer account?</b></summary>

No. The widget is a script inside Scriptable, which you install from the App Store.
</details>

<details><summary><b>Why is the calorie goal 500?</b></summary>

Garmin has no active-calorie goal. Change it with the widget parameter: `kcal=600`.
</details>

<details><summary><b>How are intensity minutes calculated?</b></summary>

Vigorous minutes count double, as in Garmin. The widget shows today's against a seventh of your weekly goal (with 500 a week, 71 a day), because Garmin only sets a goal by week. The small card with `min` adds your total from Monday to today.
</details>

<details><summary><b>Why is Training Readiness missing?</b></summary>

The Personal API does not offer Training Readiness, Training Status or Endurance Score (it returns 404). If Garmin adds them, `explore/explore.py` will detect it.
</details>

<details><summary><b>What happens when the key expires?</b></summary>

Garmin emails you a week before, and the widget says it has expired. Create a new one and use *Change key* in the script's menu.
</details>

<details><summary><b>How do I update the widget?</b></summary>

Open Garmin Health in Scriptable and tap *Check for update*.
</details>

<details><summary><b>Does it work on Android?</b></summary>

No. Scriptable is iOS and iPadOS only.
</details>

<details><summary><b>How do I remove it?</b></summary>

Touch and hold each widget → *Remove Widget*, delete the Garmin Health script in Scriptable and delete the key in [Garmin Connect → Settings → Personal API Key](https://connect.garmin.com/app/settings/personalApiToken). Without the key, no one can read your data with it again.
</details>

## Troubleshooting

| Symptom | Fix |
|---|---|
| "Garmin doesn't accept your key…" (*Key not accepted* on the Lock Screen) | The key expired, was deleted or wasn't pasted whole. Create a new one (step 3) and add it with *Change key* (step 4). |
| ⚠︎ next to the time, or “Couldn't load your Garmin data” | A temporary Garmin error. The widget retries and shows the saved data with ⚠︎. |
| An old time at the top right, or *Not synced today* | Your watch hasn't synced today. Open the Garmin Connect app. |
| Values show `—` | There is no data for today yet (for example, HRV and sleep need you to sleep with the watch) or your watch doesn't measure that metric. |
| “Open the script…” | No key saved. Run Garmin Health in Scriptable and paste it (step 4). |
| Running Garmin Health does nothing | The key prompt was closed without saving (Cancel, or left empty). Tap ▶ again, paste the key and tap *Save* (step 4). |
| *Copy installer* doesn't copy (on the website) | Some browsers block the button. The code is left selected: touch and hold it and choose *Copy*. |

## Repo layout

```
scriptable/Garmin Health.js   The widget (one script for every size)
scriptable/install.js         One-run installer
explore/explore.py            Personal API explorer
web/index.html                Website (one HTML for every language)
web/assets/app.js             Translation loading and copy button
web/i18n/{es,en}.json         Website texts
vercel.json                   Vercel deployment (/es and /en → same HTML)
tests/                        Tests (Vitest) for the website and the widget
README.en.md                  English README
```

## Development

Needs Node 24 and pnpm. Every change goes through a pull request: CI runs four required checks and `main` refuses the merge until they are green.

```bash
pnpm install
pnpm lint            # Biome: lint for JS, CSS, HTML and JSON
pnpm format          # Biome: format (CI only checks: pnpm format:check)
pnpm test            # Vitest; pnpm test:coverage adds coverage (80 % minimum)
```

The widget is tested as is, as a single file: the tests mock the Scriptable APIs (`tests/scriptable-env.js`). The fourth check is the [SonarCloud](https://sonarcloud.io/project/overview?id=diegoberges_garmin-health-widget) quality gate.

## Security

The key is **never** stored in this repo or in the script. If it leaks, delete it in Garmin Connect: the key and all its tokens stop working.

## License and disclaimer

[MIT](LICENSE). Independent project, **not affiliated with or endorsed by Garmin**. Garmin, Garmin Connect and Body Battery are trademarks of Garmin Ltd. or its subsidiaries.
