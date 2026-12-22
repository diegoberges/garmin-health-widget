<div align="center">

**Español** · [English](README.en.md)

# ⚡ Garmin Health Widget

**Tus datos de Garmin en los widgets del iPhone: pantalla de inicio y de bloqueo.**

Pasos · Calorías · Minutos de intensidad · Body Battery · Sueño · HRV

Gratis · Sin cuenta de desarrollador de Apple · Sin servidor · API oficial de Garmin

[**🌐 Web e instrucciones**](https://garmin-health-widget.vercel.app/es) · [Instalación](#instalación) · [Datos](#datos-disponibles-en-la-personal-api) · [FAQ](#preguntas-frecuentes)

<img src="web/preview.png" alt="Web de Garmin Health Widget: el titular en una tarjeta blanca junto a seis widgets de ejemplo, claros y oscuros" width="720">

</div>

---

## ¿Qué es?

Garmin Connect no tiene widgets en iOS. Este proyecto los añade con **un único script de [Scriptable](https://scriptable.app)** (app gratuita), que lee tus datos con la **[Personal API](https://developer.garmin.com/gc-developer-program/personal/personal-api) oficial de Garmin**. Corre entero en tu iPhone: no hay servidor, ni cuenta de desarrollador, ni nada que firmar cada 7 días.

Cada tarjeta enseña **una cifra grande, su estado frente a tu rango normal y los últimos días**, en el estilo de las tarjetas de métrica de la app The Outsiders:
- **El color dice el estado.** Verde: en tu rango normal. Ámbar: algo que mirar. La flecha y la palabra dicen la dirección; el color, si importa (un pulso en reposo bajo sale en verde, una HRV baja en ámbar). El único acento, azul cobalto, marca los días con el objetivo cumplido; todo lo demás es blanco y gris.
- **Tu rango normal** es tu media de los últimos 28 días ± 1,5 desviaciones, con un ancho mínimo por métrica. La HRV usa el rango que calcula Garmin y el sueño, su valoración (Excelente, Bueno, Aceptable, Malo).
- **Actividad:** pasos y calorías activas frente a su objetivo, con barras de los últimos días (azul cobalto los días cumplidos, gris el resto y hoy dentro del hueco del objetivo). Los minutos de intensidad se cuentan por semana, como Garmin.
- **Tu rango en cifras:** los pequeños de una métrica dicen el estado con tu rango normal, p. ej. «Bajo · normal 50–56».

| Widget | Dónde | Contenido |
|---|---|---|
| Circular | 🔒 Pantalla de bloqueo | Tres anillos, cada uno con su icono: pasos, calorías activas y minutos de intensidad de hoy (con `salud`: sueño, HRV y reposo) |
| Rectangular | 🔒 Pantalla de bloqueo | Los mismos anillos con una leyenda que nombra cada uno y da su cifra; en salud, el anillo marca tu rango normal y un punto, hoy |
| En línea | 🔒 Encima de la hora | `7.643 · 320 kcal · 27 min` (pasos, calorías activas y minutos de intensidad de hoy) |
| Pequeño | 🏠 Inicio | Pasos de hoy, % del objetivo y los últimos 7 días |
| Mediano | 🏠 Inicio | Pasos con su gráfica, más calorías activas e intensidad de la semana |
| Grande | 🏠 Inicio | Pasos de 14 días con los días marcados, calorías activas e intensidad de la semana |

Con el parámetro `salud`, el mediano es la tarjeta de Body Battery (cifra, nivel, lo que cargó esta noche frente a tus noches normales y, al lado, la curva del día por horas) y el grande añade sueño, HRV, pulso en reposo, estrés, respiración y oxígeno. Cada tarjeta lleva la hora de la última sincronización: con **⚠︎** en ámbar si muestra datos guardados, y sin hora y con «Sin sincronizar hoy» si el reloj aún no ha sincronizado.

Los textos del widget salen en español o en inglés según el idioma del iPhone.

### Parámetro del widget (opcional)

Mantén pulsado el widget → *Editar widget* → *Parameter*. Las palabras valen con o sin tilde y en inglés:

| Parámetro | Efecto |
|---|---|
| *(nada)* | Actividad: pasos, calorías activas e intensidad de la semana |
| `pasos`, `calorias` o `min` | Pequeño de esa métrica de actividad (`steps`, `calories`, `intensity`). En la pantalla de bloqueo, `min` ordena los anillos así: calorías, minutos de intensidad de hoy y pasos |
| `salud` (o `health`) | Body Battery; el grande añade todas las métricas del cuerpo |
| `metricas` (o `metrics`) | Varias métricas del cuerpo en una tarjeta |
| `reposo`, `hrv`, `sueno`, `battery`, `resp`, `spo2` o `estres` | Pequeño de una sola métrica del cuerpo (`resting`, `sleep`, `stress`…) |
| `kcal=600` | Objetivo de calorías activas. Garmin no tiene uno; por defecto 500. |
| `tema=blanco` o `tema=negro` (o `theme=white\|black`) | Tema fijo. Sin parámetro, el widget sigue el modo claro u oscuro del iPhone |

Se pueden combinar: `salud, kcal=600, tema=blanco`. Pon varios pequeños, cada uno con su métrica.

### Temas

| Tema | Fondo | Verde (normal) | Ámbar (a mirar) | Barras: cumplido / no |
|---|---|---|---|---|
| `negro` | `#1C212B` → `#161A22` | `#3DDC84` | `#FFB224` | `#6F8CFF` / `#363D4A` |
| `blanco` | `#FFFFFF` → `#F4F6F9` | `#1F9D55` | `#D98A00` | `#2F5BFF` / `#D5DAE2` |

Sin tema fijo, el fondo, el texto y las etiquetas siguen el modo del iPhone. Las gráficas son imágenes y no pueden cambiar solas, así que usan una paleta gris (`#8A94A6`), un cobalto (`#4A72FF`) y verdes y ámbares intermedios que se leen sobre los dos fondos. Es la misma paleta que la web.

## Requisitos

- ⌚ Un reloj Garmin que sincronice con Garmin Connect. Las métricas dependen del modelo.
- 📱 iPhone con **iOS 16** o superior (necesario para los widgets de la pantalla de bloqueo).
- 🧩 [Scriptable](https://apps.apple.com/app/scriptable/id1405459188), gratis.
- 🔑 Una **Personal API Key** de Garmin: gratis y sin aprobación.

## Instalación

### 1. Instala Scriptable

Desde la [App Store](https://apps.apple.com/app/scriptable/id1405459188).

### 2. Instala el widget

En Scriptable pulsa **+**, pega este instalador ([`scriptable/install.js`](scriptable/install.js)) y pulsa **▶︎**:

```javascript
const url = "https://raw.githubusercontent.com/diegoberges/garmin-health-widget/main/scriptable/Garmin%20Health.js";
const code = await new Request(url).loadString();
let fm = FileManager.local();
try { fm = FileManager.iCloud(); fm.documentsDirectory(); } catch { fm = FileManager.local(); }
fm.writeString(fm.joinPath(fm.documentsDirectory(), "Garmin Health.js"), code);
const a = new Alert();
const es = String(Device.language()).toLowerCase().startsWith("es");
a.title = es ? "Instalado ✅" : "Installed ✅";
a.message = es
  ? "Crea tu clave en Garmin Connect (paso 3) y luego abre «Garmin Health» con ▶️."
  : "Create your key in Garmin Connect (step 3), then open “Garmin Health” and tap ▶️.";
a.addAction("OK");
await a.present();
```

Descarga el widget y lo guarda como **Garmin Health**. Después puedes borrar el instalador.

Cuando veas **Instalado ✅**, crea tu clave (paso 3) antes de abrir el script.

<details>
<summary>Instalación manual</summary>

Copia el contenido de [`scriptable/Garmin Health.js`](scriptable/Garmin%20Health.js) en un script nuevo de Scriptable llamado *Garmin Health*, o **copia** (no muevas) el archivo en `iCloud Drive/Scriptable/`.

</details>

### 3. Crea tu Personal API Key

Abre [Garmin Connect → Settings → Personal API Key](https://connect.garmin.com/app/settings/personalApiToken) en Safari en el iPhone o en el navegador del ordenador. Acepta las condiciones, elige la caducidad (**1 año** recomendado) y pulsa *Create*.

> ⚠️ La clave **solo se muestra una vez**: cópiala, deja esa pestaña abierta o apunta sus 4 últimos caracteres (en el paso 4 el script te los enseña) y pégala antes de copiar nada más. Si la creas en el ordenador, pásala al iPhone (AirDrop, Notas o la app Contraseñas). Si la pierdes, crea otra.

### 4. Pon tu clave

Abre **Garmin Health** en Scriptable y pulsa **▶︎**. Pega la clave y pulsa *Guardar*: se guarda en el **Keychain del iPhone**, no en el script.

Al guardar, el script te dice cómo acaba la clave: tiene que acabar igual que la que copiaste. Después sale el menú: toca **Vista previa: mediano** y, si ves tus datos de hoy (o *Sin sincronizar hoy*, si el reloj aún no ha sincronizado), la clave funciona. Si sale *Clave no válida* al abrir la vista previa, lo normal es que no se copiara entera: si aún la tienes, toca *Cambiar clave* y pégala de nuevo; si no, crea otra.

El menú del script ofrece:
- Vista previa de cada tamaño
- Ver datos (JSON)
- Cambiar clave
- Buscar actualización

### 5. Añade el widget

- **Pantalla de inicio:** mantén pulsado un hueco → *Editar* → *Añadir widget* → Scriptable → elige el tamaño.
- **Pantalla de bloqueo:** mantén pulsada la pantalla de bloqueo → *Personalizar* → *Pantalla de bloqueo* → toca la zona de widgets → Scriptable.
- Después toca el widget en modo edición y en **Script** elige **Garmin Health**.

## Cómo funciona

```
⌚ Reloj ──sync──► ☁️ Garmin Connect ──Personal API──► 🧩 Scriptable (iPhone) ──► widget
```

1. La **Personal API Key** se cambia por un **token de 24 h** (`POST /personalapitoken-service/.../token` con `Authorization: ApiKey …`). El token se guarda en el Keychain y se renueva solo.
2. El widget hace cuatro peticiones (`Authorization: Bearer …`):
   - **Resúmenes diarios de los últimos 28 días:** pasos, calorías, minutos de intensidad, Body Battery, estrés, pulso en reposo, SpO2 y respiración. De ahí salen tu rango normal y las gráficas.
   - **Sueño de los últimos 14 días** (puntuación, valoración y duración).
   - **HRV de los últimos 14 días**, con el rango que calcula Garmin.
   - **Serie de Body Battery del día**, para la curva.
3. **Refresco:**
   - Pide a iOS actualizar cada 15 min, aunque es iOS quien decide cuándo.
   - La hora arriba a la derecha de cada tarjeta es la del último dato que tiene Garmin, que depende de cuándo sincroniza el reloj.
4. **Errores:**
   - Si la API falla, muestra los últimos datos guardados con **⚠︎**. Si Garmin rechaza la clave (caducada o borrada), no: lo dice y te manda a *Cambiar clave*.
   - Ante errores 5xx reintenta hasta 3 veces.
   - Si el servidor de tokens de Garmin falla (le pasa a veces), reutiliza el token anterior mientras siga siendo válido.

**Privacidad:** la clave y el token solo se guardan en el Keychain de tu iPhone. Tus datos van de Garmin a tu iPhone y a ningún otro sitio.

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

### Ejemplo con curl

```shell
# 1. Cambia la clave por un token (válido 24 h)
TOKEN=$(curl -s -X POST \
  -H "Authorization: ApiKey $GARMIN_API_KEY" \
  https://personal.connectapi.garmin.com/personalapitoken-service/personal-api/personal-api-key/token)

# 2. Pide el resumen de hoy
curl -s -H "Authorization: Bearer $TOKEN" \
  "https://personal.connectapi.garmin.com/usersummary-service/v2/dailysummaries?startDate=$(date +%F)&endDate=$(date +%F)" \
  | jq '.data[0].bodyBattery.latestValue'
```

## Explorar la API

[`explore/explore.py`](explore/explore.py) usa solo la librería estándar de Python. Pide un token, prueba todos los endpoints anteriores y muestra cuáles devuelven datos. Sirve para depurar o para comprobar si Garmin añade métricas nuevas.

```shell
echo "GARMIN_API_KEY=tu-clave" > .env    # excluido por .gitignore
python3 explore/explore.py               # hoy
python3 explore/explore.py 2026-12-01    # otra fecha
```

- El token se guarda en `secrets/token.json` y las respuestas en `data/`. Las dos carpetas están excluidas por `.gitignore`.
- Si ves `CERTIFICATE_VERIFY_FAILED` con el Python de python.org en macOS, ejecuta `Install Certificates.command` o usa `SSL_CERT_FILE=/etc/ssl/cert.pem python3 explore/explore.py`.

## Personalizar

Todo está en [`scriptable/Garmin Health.js`](scriptable/Garmin%20Health.js):

| Qué | Dónde |
|---|---|
| Frecuencia de refresco | `REFRESH_MINUTES` |
| Objetivo de calorías activas por defecto | `DEFAULT_KCAL_GOAL` (o el parámetro `kcal=`) |
| Colores de los temas y de las gráficas | `THEMES` (temas fijos) y `AUTO_DRAWN` (gráficas en el tema automático) |
| Métricas que se piden | `fetchData()`. Añade endpoints de la tabla de datos. |
| Rango normal y estado | `normalBand()`, `judge()`, `MIN_HALF` (ancho mínimo) y `BAD_DIR` (qué dirección es mala) |
| Textos e idiomas | Objeto `T` (`es` y `en`) |
| Diseño de cada tamaño | `build()` elige la tarjeta: `buildActivity…()`, `buildSingle()`, `buildBB…()`, `buildMetrics…()`, `buildHealthLarge()` y los de la pantalla de bloqueo |

> Si modificas el script, *Buscar actualización* lo sobrescribirá con la versión de GitHub.

## Preguntas frecuentes

<details><summary><b>¿Cuesta algo?</b></summary>

No. Scriptable es gratis, la Personal API es gratis para uso personal y no hay servidor.
</details>

<details><summary><b>¿Necesito una cuenta de desarrollador de Apple?</b></summary>

No. El widget es un script dentro de Scriptable, que se instala desde la App Store.
</details>

<details><summary><b>¿Por qué el objetivo de calorías es 500?</b></summary>

Garmin no tiene objetivo de calorías activas. Cámbialo con el parámetro del widget: `kcal=600`.
</details>

<details><summary><b>¿Cómo se calculan los minutos de intensidad?</b></summary>

Se cuentan por semana, como en Garmin: los minutos de lunes a hoy (los vigorosos valen doble) frente a tu objetivo semanal. La gráfica los va sumando día a día. El mediano y el grande enseñan además los minutos de hoy.
</details>

<details><summary><b>¿Por qué no aparece Training Readiness?</b></summary>

La Personal API no ofrece Training Readiness, Training Status ni Endurance Score (devuelve 404). Si Garmin los añade, `explore/explore.py` lo detectará.
</details>

<details><summary><b>¿Qué pasa cuando caduca la clave?</b></summary>

Garmin avisa por email una semana antes, y el widget dice que ha caducado. Crea una nueva y usa *Cambiar clave* en el menú del script.
</details>

<details><summary><b>¿Cómo actualizo el widget?</b></summary>

Abre Garmin Health en Scriptable y pulsa *Buscar actualización*.
</details>

<details><summary><b>¿Funciona en Android?</b></summary>

No. Scriptable es solo para iOS y iPadOS.
</details>

<details><summary><b>¿Cómo lo quito?</b></summary>

Mantén pulsado cada widget → *Eliminar widget*, borra el script Garmin Health en Scriptable y borra la clave en [Garmin Connect → Settings → Personal API Key](https://connect.garmin.com/app/settings/personalApiToken). Sin la clave, nadie puede volver a leer tus datos con ella.
</details>

## Solución de problemas

| Síntoma | Solución |
|---|---|
| «Garmin no acepta tu clave…» (*Clave no válida* en la pantalla de bloqueo) | La clave ha caducado, se ha borrado o no se pegó entera. Crea una nueva (paso 3) y ponla con *Cambiar clave* (paso 4). |
| ⚠︎ junto a la hora, o «No se pudieron cargar tus datos de Garmin» | Fallo temporal de Garmin. El widget reintenta y muestra los datos guardados con ⚠︎. |
| Una hora antigua arriba a la derecha, o *Sin sincronizar hoy* | El reloj no ha sincronizado hoy. Abre la app Garmin Connect. |
| Valores con `—` | Todavía no hay datos de hoy. Por ejemplo, HRV y sueño necesitan que duermas con el reloj. |
| «Abre el script…» | No hay clave guardada. Ejecuta Garmin Health en Scriptable y pégala (paso 4). |
| Al ejecutar Garmin Health no pasa nada | Se cerró el cuadro de la clave sin guardarla (con Cancelar o vacío). Pulsa ▶ otra vez, pega la clave y pulsa *Guardar* (paso 4). |
| *Copiar instalador* no copia (en la web) | Algunos navegadores no dejan copiar con el botón. El código queda seleccionado: mantén pulsado encima y elige *Copiar*. |

## Estructura del repo

```
scriptable/Garmin Health.js   El widget (un script para todos los tamaños)
scriptable/install.js         Instalador de una sola ejecución
explore/explore.py            Explorador de la Personal API
web/index.html                Web (un único HTML para todos los idiomas)
web/assets/app.js             Carga de traducciones y botón de copiar
web/i18n/{es,en}.json         Textos de la web
vercel.json                   Despliegue en Vercel (/es y /en → mismo HTML)
tests/                        Tests (Vitest) de la web y del widget
README.en.md                  README en inglés
```

## Desarrollo

Requiere Node 24 y pnpm. Todo cambio entra por pull request: la CI ejecuta cuatro comprobaciones obligatorias y `main` no acepta el merge hasta que estén en verde.

```bash
pnpm install
pnpm lint            # Biome: lint de JS, CSS, HTML y JSON
pnpm format          # Biome: formatea (en la CI solo se comprueba: pnpm format:check)
pnpm test            # Vitest; pnpm test:coverage añade la cobertura (mínimo 80 %)
```

El widget se prueba tal cual, como un único archivo: los tests simulan las APIs de Scriptable (`tests/scriptable-env.js`). La cuarta comprobación es el quality gate de [SonarCloud](https://sonarcloud.io/project/overview?id=diegoberges_garmin-health-widget).

## Seguridad

La clave **nunca** se guarda en este repo ni en el script. Si se filtra, bórrala en Garmin Connect: se invalidan la clave y todos sus tokens.

## Licencia y aviso

[MIT](LICENSE). Proyecto independiente, **no afiliado ni respaldado por Garmin**. Garmin, Garmin Connect y Body Battery son marcas de Garmin Ltd. o sus filiales.
