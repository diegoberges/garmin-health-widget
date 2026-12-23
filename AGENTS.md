# Garmin Health Widget: guía para agentes

Widgets de iPhone (pantalla de inicio y de bloqueo) con los datos de Garmin Connect, hechos con **un único script de
[Scriptable](https://scriptable.app)** que lee la **Personal API oficial de Garmin**. Corre entero en el iPhone: sin
servidor ni cuenta de desarrollador. Además hay una **web estática** con las instrucciones (es/en), desplegada en
Vercel: <https://garmin-health-widget.vercel.app>.

Los README (`README.md` en español, `README.en.md` en inglés) son la documentación para usuarios: qué muestra cada
widget, instalación, datos disponibles en la API, FAQ. Esta guía es lo que necesita quien trabaja en el código.

## Reglas de trabajo

- **Todo cambio va por pull request.** Nunca push directo a `main`: está protegida (PR obligatorio, también para
  admins, sin aprobaciones necesarias). Crea una rama, abre el PR y no lo mergees tú.
- **`main` bloquea el merge hasta que los 4 checks estén en verde:** `Lint`, `Format`, `Tests`, `SonarCloud`
  (`.github/workflows/ci.yml`). Si añades o renombras un job requerido, actualiza también la protección de rama
  (`gh api -X PUT repos/diegoberges/garmin-health-widget/branches/main/protection`).
- Los jobs de la CI son **independientes a propósito**: no uses `needs` entre checks requeridos, porque GitHub da por
  superado un job requerido que se salta.
- Antes de subir: `pnpm lint && pnpm format:check && pnpm test:coverage`.
- Idiomas: código, comentarios, commits y nombres en **inglés**. Los textos visibles van **siempre en los dos idiomas**
  (es y en), tanto en la web como en el widget. Los README existen en los dos idiomas: si cambias uno, cambia el otro.
- Mensajes de commit al estilo Conventional Commits (`feat:`, `fix:`, `chore:`, `test:`, `docs:`).

## Estructura

```
scriptable/Garmin Health.js   El widget: un único script para todos los tamaños (≈1500 líneas)
scriptable/install.js         Instalador que el usuario pega en Scriptable (descarga el script de main)
web/index.html                Web: un único HTML con los textos en español; app.js los traduce
web/assets/app.js             Carga de traducciones + botón de copiar el instalador
web/assets/site.css           Estilos de la web
web/i18n/{es,en}.json         Textos de la web
tests/                        Vitest: scriptable-env.js (mocks de Scriptable), scriptable.test.js, web.test.js
explore/explore.py            Explorador local de la Personal API (Python, solo stdlib; no se despliega)
vercel.json                   Despliegue: sirve web/, /es y /en reescriben a /, sin install ni build
```

Ignorado por git y con datos personales: `.env` (`GARMIN_API_KEY`), `secrets/` (token), `data/` (volcados de la API).
No los leas salvo que haga falta, y nunca los subas ni los copies en tests o fixtures.

## Stack y comandos

Node 24 + **pnpm** (versión fijada en `packageManager`). No uses npm ni yarn.

| Pieza | Uso |
|---|---|
| **Biome 2** (`biome.json`) | Lint y formato de JS, CSS, HTML y JSON. Los `.md` quedan fuera |
| **Vitest 5** + `@vitest/coverage-v8` | Tests y cobertura (umbral 80 % en `vitest.config.js`) |
| **happy-dom** | DOM para los tests de la web (`// @vitest-environment happy-dom`) |
| **SonarCloud** | Proyecto `diegoberges_garmin-health-widget`, org `diegoberges`, quality gate esperado en la CI |

```bash
pnpm install
pnpm lint            # biome lint (la CI añade --error-on-warnings: un aviso también falla)
pnpm format          # biome format --write
pnpm format:check    # lo que comprueba la CI
pnpm test            # vitest run
pnpm test:coverage   # + coverage/lcov.info para SonarCloud
```

La web no tiene build: Vercel sirve `web/` tal cual (`installCommand: ""`, `buildCommand: ""`). Para verla en local
hace falta un servidor estático de `web/` que responda a `/es` y `/en` con `index.html`, como los rewrites de
`vercel.json`: el botón de idioma enlaza a esas rutas.

### Configuración de Biome a tener en cuenta

- Estilo: comillas dobles, punto y coma, 2 espacios, 120 columnas (el estilo que ya tenía el código).
- `noUndeclaredVariables` activado. Los globales de Scriptable están declarados en el override de `scriptable/**`;
  si el script usa una API nueva de Scriptable (p. ej. `Notification`, `Location`), añádela ahí y a
  `tests/scriptable-env.js`.
- Reglas desactivadas:
  - `web/index.html`: `useSemanticElements` (el acordeón de la FAQ es un `div role="group"`).
  - CSS: `noDescendingSpecificity` (4 reglas; reordenarlas puede cambiar la cascada).
- **Cuidado con `biome lint --write --unsafe`:** `useMathMinMax` convierte comparaciones de strings en
  `Math.min(...)` y devuelve `NaN` (pasó con las fechas `yyyy-MM-dd` de `fetchData`, ahora con `biome-ignore`).
  Revisa el diff de cualquier autofix inseguro.
- El formateador de HTML respeta el contenido de `<pre>` (el instalador de la web), pero escribe `<pre\n><code>`:
  es intencionado, no lo "arregles".

## El widget (`scriptable/Garmin Health.js`)

- **Se distribuye desde `main`.** El instalador y la opción *Buscar actualización* descargan
  `raw.githubusercontent.com/.../main/scriptable/Garmin%20Health.js`. **Mergear en `main` es publicar** a todos los
  usuarios que actualicen. La actualización solo se acepta si el archivo contiene `Garmin Health widget` (comentario de
  la cabecera): no lo quites.
- **`VERSION`** (`const VERSION = "x.y.z"`): súbela en cada cambio del script que llegue a los usuarios. La
  autoactualización la lee con una regex, así que mantén ese formato exacto.
- Tiene que seguir siendo **un solo archivo sin `import`/`export`**: Scriptable lo ejecuta como el cuerpo de una
  función async (por eso hay `await` de primer nivel). Las tres primeras líneas son metadatos de Scriptable: no las
  muevas.
- Corre en JavaScriptCore de iOS 16+: ES2020+ está bien (`?.`, `??`, `catch {}`), sin APIs de Node ni del navegador.
- Flujo: `config.runsInWidget` → `runInWidget()` (pinta el widget según `config.widgetFamily`); si no, `runInApp()`
  (menú con vistas previas, ver datos, cambiar clave y buscar actualización). El orden del menú lo usan los tests por
  índice.
- API: la Personal API Key (Keychain `garmin_health_api_key`) se cambia por un token JWT de 24 h (Keychain
  `garmin_health_token`). Peticiones secuenciales a propósito (la primera obtiene el token). Reintenta 5xx hasta 3
  veces, renueva el token una vez ante 401 y, si el endpoint de tokens falla, reutiliza el anterior si le queda más de
  1 min. Si todo falla, pinta la caché (`garmin-health-cache.json`) marcada con ⚠︎, salvo si el endpoint de tokens
  rechaza la clave (401/403): entonces no hay caché que valga, el widget dice que Garmin no acepta la clave
  (`keyRejected`, «Clave no válida»: caducada, borrada o mal pegada) y la vista previa de la app ofrece *Cambiar clave*.
- `fetchData()` es el modelo de datos del widget: aquí se decide qué se muestra. Pide 28 días de resúmenes diarios
  y 14 de sueño y HRV, y guarda en `history` una serie por métrica (hoy al final, `null` donde no hay dato).
  Intensidad = moderados + 2 × vigorosos (como Garmin). Garmin solo da objetivo semanal: el del día es la séptima parte
  (`ACTIVITY.int`), y el pequeño de `min` añade el total desde el lunes. La serie de Body Battery se reduce a ≤ 96
  puntos.
- Diseño «Nivel»: cada tarjeta es un depósito que se llena en gris hasta el % del objetivo (`tanksImage`, `drawTank`) y
  pasa a verde entero al cumplirlo. Sin línea que cruce la tarjeta: las cifras van encima y las tacharía; solo una marca corta a
  la derecha. Las métricas del cuerpo usan un medidor (`drawGauge`, `levelOf`): el rango normal es el tercio central, en
  verde, y la línea es hoy. El grande de salud es una frase (`healthSentence`, textos en `T.nightAndBattery`, `T.watch`)
  y una lista con lo que hay que mirar primero.
- El dibujo va de fondo, de borde a borde, en un *stack* que llena el widget (`newCard(imagen)`), encima del degradado:
  así, en automático, el fondo sigue el modo claro u oscuro. El *stack* tiene que llegar a los bordes: necesita un
  `addSpacer()` flexible en cada eje.
- Estado: `normalBand()` (media de 28 días ± 1,5 desviaciones, ancho mínimo `MIN_HALF`) y `judge()`; el color dice si
  importa (`BAD_DIR`: verde si está en rango o el desvío es bueno, ámbar si es malo), la flecha la dirección. La HRV
  usa el rango de Garmin y el sueño su valoración. El color solo significa estado: lo que se llena es
  gris hasta que se cumple el objetivo, y nada de colores por métrica ni de acento.
- Parámetro del widget: palabras que eligen la vista (`PARAMS.view`, tabla `VIEWS`, con o sin tilde y en inglés:
  `pasos`, `calorias`, `min`, `salud`, `metricas`, `reposo`, `hrv`, `sueno`, `battery`, `resp`, `spo2`, `estres`),
  `kcal=N` (objetivo de calorías activas, por defecto 500) y `tema=`/`theme=` (`blanco|white`, `negro|black`). `build()`
  elige la tarjeta según tamaño y vista. Sin tema, el texto, el fondo y las etiquetas usan `Color.dynamic`; las
  gráficas son imágenes y usan una paleta gris que se lee en los dos fondos (`AUTO_DRAWN`).
- Pantalla de bloqueo (en blanco, iOS lo tiñe): el circular es un depósito (el de la vista: `circleKey`) y el
  rectangular, tres (`lockItem`): pasos, calorías y minutos de hoy (`min` los ordena calorías, minutos y pasos) o, en
  salud, Body Battery, sueño y HRV. Cada uno lleva su icono y su cifra (los miles, abreviados: `fmtShort`). Solo se llena
  lo que tiene objetivo o puntuación sobre 100, y solo un objetivo cumplido queda blanco entero. Nada de pisos: Garmin
  los cuenta de forma poco fiable.
- Tamaños: las tarjetas están maquetadas para el **iPhone 15 Pro** (pequeño 158 pt, mediano 338 × 158, grande
  338 × 354); `mediumWidth()` saca el ancho real del widget por la pantalla y `pt()` escala cada medida fija, para que
  en otros iPhones nada se coma el margen. Las maquetas de la web usan los mismos tamaños.
- Textos en el objeto `T` (`es`/`en`, según `Device.language()`), incluidos separadores decimales y de miles.

### Cómo se testea

Un plugin de `vitest.config.js` envuelve el archivo en `export default async function runScript() { … }` sin
cambiar los números de línea (la cobertura apunta al archivo real) y devuelve `get(name)` para leer cualquier función
interna. Cada `run()` del test ejecuta el script completo contra los mocks de `tests/scriptable-env.js`:

- `installScriptable({ language, runsInWidget, widgetFamily, widgetParameter, keychain, files, route, alerts, alertText })`.
- `route(url, req)` responde a cada `Request` con `{ status, body }`; `garmin(overrides)` en el test simula una API sana.
- Los objetos de dibujo (`ListWidget`, `DrawContext`, `Font`…) son stubs permisivos que registran cada `addText` en
  `texts`: compara textos, no píxeles.
- La fecha está fijada al miércoles 9 de dic. de 2026 (fake timers solo de `Date`).
- Para probar funciones sueltas sin que la carga del script haga peticiones, ejecuta en modo app con el menú
  cancelado: `run({ runsInWidget: false, ... })`.

Los datos de prueba son sintéticos: no uses los volcados de `data/`.

## La web (`web/`)

- Un único `index.html` para los dos idiomas. Los elementos llevan `data-i18n` (texto), `data-i18n-html` (HTML de
  confianza de nuestros JSON: enlaces, `<strong>`, `<kbd>`) o `data-i18n-attr="attr: clave; attr2: clave2"`.
- Idioma: primer segmento de la ruta (`/es`, `/en`) → elección guardada en `localStorage.lang` → idiomas del navegador
  → inglés. El `body` está oculto (`visibility: hidden`) hasta que se aplica la traducción (`html.i18n-ready`)
  o, como red de seguridad, durante 2 s como máximo. En español se muestra sin esperar al JSON: el HTML ya lo lleva.
  Si el inglés no carga, la página se queda en español y `#lang-notice` lo dice en los dos idiomas, con *Reintentar*; el
  botón de copiar usa los textos de reserva de `app.js` (iguales a `copy` en `es.json`: lo comprueba un test).
- El HTML lleva **el texto en español escrito dentro** (también `<title>`, `content` de las meta y `aria-label`), para
  que la página tenga contenido sin JS, para buscadores y para que Sonar/Biome no vean títulos vacíos. `app.js` lo
  sobrescribe con el idioma elegido.
- **Al añadir o cambiar un texto:** clave en `es.json` y en `en.json`, **y el mismo texto en español en el HTML**. Los
  tests fallan si las claves de los dos idiomas no coinciden, si alguna está vacía, si el HTML usa una clave que no
  existe o si el texto del HTML no coincide con `es.json` (se comparan con los espacios colapsados).
- Las maquetas de widget copian lo que dibuja el script con datos de ejemplo fijos: los depósitos y los
  medidores son CSS (`.tank` con `--level`, `.gauge` con `--at`) y la curva de Body Battery, un SVG en línea; los colorean
  los tokens `--w-*` y `--d-*` de `site.css`. Esos
  tokens son los `THEMES` del script (blanco por defecto), así que **la web y los
  widgets comparten paleta**: si cambias `THEMES`, cambia también `site.css`, y al revés. El selector de tema
  (Automático / Blanco / Negro, como el script), en la cabecera de la sección de widgets, solo cambia los widgets: pone
  `data-widget-theme` (`white` o `black`) en `main.devices`. Automático, el de partida, pinta el modo claro u oscuro del
  dispositivo y lo sigue; Blanco y Negro lo fijan hasta que se vuelve a Automático. La maqueta de la pantalla de bloqueo es siempre la oscura. Si cambia el script (tamaños,
  textos), cambia también las maquetas, también la del hero.
- **La web es corta a propósito** (unas 4 pantallas en ordenador y 5 en móvil): lo que no hace falta aún va plegado en
  `<details>`. Los pasos (`.step`) se abren de uno en uno; `openDetails()` abre lo que apunte cualquier enlace `#…` y el
  paso que lo contiene, y el clic en un paso mantiene su título en el sitio y deja `#step-N` en la dirección.
- **El hero es un iPhone** (`.phone`) dibujado en HTML y CSS a tamaño real: al abrir se ve la pantalla de bloqueo, se
  desbloquea y queda la de inicio. Es solo CSS (`unlock`, `forward` en `site.css`), sin nada que tocar; el estado final
  es el de partida del HTML, así que con movimiento reducido o sin JS se ve la pantalla de inicio.
- **El selector «Vista» de la galería** enseña cada vista del script en todos los tamaños. Las maquetas de todas las vistas
  están en el HTML con `data-for="vista…"` y `showView()` muestra las que tocan, según el reparto de `build()`; `showParameter()` escribe
  qué poner en *Parameter* (`data-word`, por idioma). Si el script gana o cambia una vista, cambia también las maquetas
  y las palabras: un test las busca en `VIEWS`.
- Botón de copiar: Invoker Commands (`command="--copy"`, `commandfor="installer"`) con alternativa por `click`. Al
  repetirse el mismo resultado añade un espacio duro (U+00A0) para que VoiceOver lo vuelva a anunciar.
- El instalador solo guarda lo descargado si llega con HTTP 200 y contiene `Garmin Health widget`, como la
  autoactualización. Si lo cambias, cámbialo en los cuatro sitios (`tests/installer.test.js` ejecuta las cuatro copias):
  `scriptable/install.js`, el `<pre>` de `web/index.html`, `README.md` y `README.en.md`.
- Las capturas `web/preview.png` y `web/preview-en.png` las usan los README y la imagen OG.
- El sistema visual (fondo gris claro donde solo los widgets y las maquetas de los pasos tienen forma; el texto va
  sobre el fondo, separado por líneas, sin tarjetas; sin color de acento: las acciones van en tinta y el color solo significa estado,
  también en la página; fuente del sistema; lo que se mueve se llena como un depósito) está en
  `DESIGN.md`: léelo antes de tocar `site.css`.

## SonarCloud

- `sonar-project.properties`: fuentes `web`, `scriptable`, `explore`; tests en `tests`. Sin cobertura exigida para
  `install.js`, `explore/**` ni HTML/CSS/JSON. El HTML no cuenta para duplicación: las maquetas se
  parecen entre sí a propósito.
- El análisis es desde la CI (`SONAR_TOKEN` en los secretos del repo). El *Automatic Analysis* de SonarCloud tiene
  que estar desactivado o el scanner falla.
- El quality gate mide el **código nuevo** del PR: cobertura ≥ 80 %, duplicación ≤ 3 % y rating A en fiabilidad,
  seguridad y mantenibilidad. Un solo bug nuevo (aunque sea en CSS o HTML) deja el gate en rojo.
- Ver los issues de un PR sin token (el proyecto es público):
  `curl -s "https://sonarcloud.io/api/issues/search?componentKeys=diegoberges_garmin-health-widget&pullRequest=N&resolved=false"`
  y el estado del gate en `api/qualitygates/project_status?projectKey=diegoberges_garmin-health-widget&pullRequest=N`.
- Sonar también señala cosas que Biome no ve: plantillas anidadas (`S4624`, extrae a una variable), valores CSS
  inválidos (p. ej. `inherit` dentro de un shorthand como `font`) y accesibilidad del HTML.
