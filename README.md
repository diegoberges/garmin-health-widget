# garmin-health-widget

Widgets de iOS (pantalla de inicio y de bloqueo) con tus datos de salud de Garmin: Body Battery, estrés, sueño, HRV, pulso en reposo, pasos…

Garmin Connect no ofrece widgets en iOS; este proyecto los crea **sin cuenta de Apple Developer de pago y sin servidor**.

## Arquitectura

```
Scriptable (widget en el iPhone)
  ├─ Personal API key de Garmin guardada en el Keychain de Scriptable
  ├─ Si no hay token o tiene más de 24 h → POST /token → lo cachea
  └─ GET resumen diario / sueño / HRV → dibuja el widget
```

- **Datos:** [Garmin Connect Personal API](https://developer.garmin.com/gc-developer-program/personal/personal-api): oficial, gratuita, solo lectura y para uso personal.
- **Widget:** [Scriptable](https://scriptable.app) (gratis en la App Store). Admite widgets de pantalla de bloqueo (`accessoryCircular`, `accessoryRectangular`, `accessoryInline`).

## Instalación

1. Crea tu clave en la web de Garmin Connect → *Settings → Personal API Key* (caducidad: 1 año recomendado). Se muestra una sola vez.
2. Instala [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) (gratis) en el iPhone.
3. **Copia** (no muevas) [`scriptable/Garmin Health.js`](scriptable/Garmin%20Health.js) a `iCloud Drive/Scriptable/`, o crea un script nuevo en Scriptable y pega su contenido.
4. Abre el script en Scriptable y pulsa ▶️. La primera vez pide la clave y la guarda en el Keychain del iPhone.
5. Desde el menú puedes ver la vista previa de todos los tamaños, consultar los datos en JSON o cambiar la clave.
6. Añade el widget: mantén pulsada la pantalla de inicio o de bloqueo → *Añadir widget* → Scriptable → elige el tamaño → *Editar widget* → Script: **Garmin Health**.

### Widgets

| Tamaño | Dónde | Contenido |
|---|---|---|
| Circular | Pantalla de bloqueo | Anillo de Body Battery |
| Rectangular | Pantalla de bloqueo | Body Battery, sueño, estrés / HRV y estado / pasos y pulso en reposo |
| En línea | Pantalla de bloqueo (encima de la hora) | Body Battery, sueño y HRV |
| Pequeño | Inicio | Anillo de Body Battery, sueño y HRV |
| Mediano | Inicio | Anillo de Body Battery (con mín.–máx.), sueño, HRV, pulso en reposo, estrés y pasos |
| Grande | Inicio | Lo del mediano, más la HRV semanal y la calidad del sueño |

**Comportamiento:**
- Pide a iOS refrescar cada 15 min, aunque iOS decide cuándo lo hace.
- El pie "Sync HH:MM" es la hora del último dato que tiene Garmin, que depende de cuándo sincroniza el reloj.
- Si la API falla, muestra los últimos datos guardados con ⚠︎.
- El token se renueva solo cada 24 h.
- Ante errores 5xx de Garmin reintenta una vez.

## Datos disponibles en la Personal API

Comprobado el 2026-12-08 con `explore/explore.py`. Base URL: `https://personal.connectapi.garmin.com`.

| Métrica | Endpoint | Campos útiles |
|---|---|---|
| 🔋 Body Battery (actual, mín./máx., cargado/gastado) | `GET /usersummary-service/v2/dailysummaries?startDate=&endDate=` | `bodyBattery.latestValue`, `minValue`, `maxValue`, `chargedValue`, `drainedValue`, `dynamicFeedbackEvent` |
| 🔋 Body Battery (serie del día) | `GET /wellness-service/wellness/bodyBattery/reports/daily?startDate=&endDate=` | `bodyBatteryValuesArray` → `[timestamp, nivel]` |
| 😴 Sueño (puntuación, duración, fases) | `GET /sleep-service/sleep/dailySleep?date=` | `sleepScores.overall.value`, `sleepTimeSeconds`, `sleepScoreFeedback`, `sleepNeed` |
| 😴 Sueño (histórico) | `GET /sleep-service/sleep/dailySleepSummariesByDate?startDate=&endDate=` | igual, por día |
| 💓 HRV (anoche, media semanal, estado) | `GET /hrv-service/hrv/{fecha}` | `hrvSummary.lastNightAvg`, `weeklyAvg`, `status`, `baseline` |
| 💓 HRV (histórico) | `GET /hrv-service/hrv/daily/{inicio}/{fin}` | `hrvSummaries[]` |
| ❤️ Pulso (reposo, mín./máx., serie) | `GET /wellness-service/wellness/dailyHeartRate?date=` | `restingHeartRate`, `lastSevenDaysAvgRestingHeartRate`, `heartRateValues` |
| 😰 Estrés | `GET /usersummary-service/stats/stress/daily/{inicio}/{fin}` | `values.overallStressLevel` y duraciones por nivel |
| 👟 Pasos y distancia | `GET /usersummary-service/stats/steps/daily/{inicio}/{fin}` | `totalSteps`, `stepGoal`, `totalDistance` |
| 🏃 VO2max | `GET /metrics-service/metrics/maxmet/daily/{inicio}/{fin}` | `generic.vo2MaxPreciseValue`, `cycling` |
| 🫁 SpO2 | `GET /wellness-service/wellness/daily/spo2acclimation/{fecha}` | `averageSpO2` |
| 🎂 Edad física | `GET /fitnessage-service/fitnessage/v2/{fecha}` | `fitnessAge`, `chronologicalAge` |
| ⚖️ Peso | `GET /weight-service/weight/range/{inicio}/{fin}?includeAll=true` | `dailyWeightSummaries` |
| 💧 Hidratación | `GET /usersummary-service/stats/hydration/daily/{inicio}/{fin}` | solo si se registra en Garmin Connect |
| 📋 Resumen diario completo | `GET /usersummary-service/v2/dailysummaries?startDate=&endDate=` | `movement`, `calories`, `heartRate`, `intensityMinutes`, `stress`, `bodyBattery`, `respiration`, `pulseOx` |

También: actividades (lista, detalle y descarga .FIT), zonas de pulso, ciclo menstrual y nutrición. Lista completa en el [cliente oficial](https://github.com/garmin/connect-personal-api-python#endpoint-wrappers) y en el [Swagger](https://developer.garmin.com/gc-developer-program/personal/swagger-docs/).

**No disponible** (404): Training Readiness, Training Status, Endurance Score.

**Actualización:** los datos llegan cuando el reloj sincroniza con la app Garmin Connect; no es tiempo real.

## Explorar la API

`explore/explore.py` (solo librería estándar de Python) pide un token, prueba todos los endpoints anteriores y muestra cuáles devuelven datos. Úsalo para depurar o para comprobar si Garmin añade métricas nuevas.

```shell
echo "GARMIN_API_KEY=tu-clave" > .env    # excluido por .gitignore
python3 explore/explore.py               # hoy
python3 explore/explore.py 2026-12-01    # otra fecha
```

- El token se guarda en `secrets/token.json` y las respuestas en `data/`. Las dos carpetas están excluidas por `.gitignore`.
- Si ves `CERTIFICATE_VERIFY_FAILED` con el Python de python.org en macOS, ejecuta `Install Certificates.command` o usa `SSL_CERT_FILE=/etc/ssl/cert.pem python3 explore/explore.py`.

## Seguridad

La clave **nunca** se guarda en este repo. Si se filtra, bórrala en Garmin Connect: se invalidan la clave y todos sus tokens.

## Estado

- [x] Script de exploración de la API (qué métricas devuelve)
- [x] Widget de pantalla de bloqueo (Body Battery)
- [x] Widget rectangular (sueño, HRV, estrés)
- [x] Widget mediano de pantalla de inicio
