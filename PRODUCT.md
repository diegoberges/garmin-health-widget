# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Personas con un reloj Garmin y un iPhone que quieren ver sus datos de Garmin (actividad, Body Battery, sueño, HRV)
en los widgets de la pantalla de inicio y de bloqueo, porque Garmin Connect no tiene widgets en iOS. **No son
técnicas**: la mayoría nunca ha usado Scriptable, ni ha creado una API key, ni ha pegado un script. Hablan español o
inglés.

Llegan a la web buscando "widgets de Garmin para iPhone" y hacen la instalación desde el móvil, a menudo con el
ordenador al lado para crear la API key en Garmin Connect.

## Product Purpose

Dos piezas:

- **El widget** (`scriptable/Garmin Health.js`): un único script de Scriptable para los seis tamaños de widget
  (inicio: pequeño, mediano, grande; bloqueo: circular, rectangular, en línea), con tarjetas de métrica: una cifra
  grande, su estado frente a tu rango normal y los últimos días. Vista de actividad por defecto (pasos, calorías
  activas, intensidad de la semana) y de salud con un parámetro (Body Battery, sueño, HRV, reposo, estrés, SpO2,
  respiración).
- **La web** (`web/`, <https://garmin-health-widget.vercel.app>): explica qué es, enseña cómo queda y guía la
  instalación en 5 pasos.

La web funciona bien cuando:

1. **Quien llega termina con el widget funcionando** en su iPhone.
2. **Confía en él**: entiende que usa la API oficial de Garmin, que no hay servidor y que su clave solo vive en el
   Keychain de su iPhone.
3. **Ve claramente qué datos muestra** el widget y cómo queda en el iPhone antes de instalarlo.

## Positioning

Usa la **Personal API oficial de Garmin** (disponible desde octubre de 2026) directamente desde el iPhone: sin
servidor intermedio, sin cuenta de desarrollador de Apple, sin firmar nada cada 7 días, gratis y de código abierto
(MIT). Tus datos van de Garmin a tu iPhone y a ningún otro sitio.

## Operating Context

- Instalación: crear la Personal API Key en Garmin Connect (web, se muestra una sola vez) → instalar Scriptable desde
  la App Store → pegar el instalador en Scriptable → abrir el script y pegar la clave → añadir el widget.
- El widget se actualiza desde el propio script (*Buscar actualización*), que descarga la versión de `main` en GitHub.
- iOS decide cuándo refresca el widget (se piden 15 min); la hora arriba a la derecha de cada tarjeta es la del último dato
  que tiene Garmin.
- Requisitos: reloj Garmin que sincronice con Garmin Connect, iPhone con iOS 16 o superior, Scriptable.

## Capabilities and Constraints

- Datos que muestra el widget: pasos, calorías activas, minutos de intensidad (de hoy, frente a la séptima parte del objetivo
  semanal; los vigorosos cuentan doble, como en Garmin), Body Battery (actual, carga de la noche y gráfica del día), sueño (puntuación, valoración y
  duración), HRV (con el rango de Garmin), pulso en reposo, estrés, SpO2 y respiración, con 28 días de historia para
  el rango normal (media ± 1,5 desviaciones).
- La Personal API **no ofrece** Training Readiness, Training Status ni Endurance Score: no se pueden prometer.
- Las métricas disponibles dependen del modelo de reloj.
- Garmin no tiene objetivo de calorías activas: el widget usa 500 por defecto, configurable con el parámetro `kcal=`.
- Solo iOS y iPadOS (Scriptable no existe en Android).
- La web es estática (HTML, CSS y JS sin build) en Vercel. Es el estado actual, no un compromiso.

## Brand Commitments

- **Proyecto independiente: no debe parecer de Garmin.** Ni logo, ni colores, ni marca de Garmin. Siempre visible el
  aviso de que no está afiliado ni respaldado por Garmin (Garmin, Garmin Connect y Body Battery son marcas de Garmin).
- **Siempre bilingüe**: español e inglés con la misma calidad, en la web y en el widget.
- **Lenguaje propio**: tarjetas que se llenan como un depósito hasta el nivel de hoy (diseño «Nivel», elegido el 22 de
  diciembre de 2026). **El color dice el estado** y nada más lleva color: gris lo que
  llevas, verde el objetivo cumplido o lo normal, ámbar a mirar (elegido el 23 de diciembre de 2026); nunca un color por métrica ni una copia de la
  app Actividad de Apple. Sin anillos: la pantalla de bloqueo usa los mismos depósitos, en blanco. El widget tiene dos temas
  (blanco y negro) y por defecto sigue el modo del iPhone.
- **La web está hecha de widgets** (decidido el 13 de diciembre de 2026): fondo gris claro, tarjetas blancas con el
  radio de los widgets y **la misma paleta en la web y en el widget**. Sencilla, con el atractivo en los widgets vivos,
  no en la decoración. Corta y sin color de acento: el color solo dice el estado (decidido el 23 de diciembre de 2026).
- Nombre: Garmin Health Widget.

## Evidence on Hand

- Capturas del widget: `web/preview.png` (español) y `web/preview-en.png` (inglés), también imagen OG.
- Maquetas de los widgets hechas en HTML/CSS dentro de `web/index.html`.
- Tabla de datos de la Personal API comprobada en diciembre de 2026 (README y web).
- No hay testimonios, número de usuarios, valoraciones ni prensa: no inventarlos.

## Product Principles

1. **Que cualquiera lo instale**: cada paso, escrito para alguien que nunca ha usado una API key ni Scriptable.
2. **La confianza se gana con hechos**: API oficial, sin servidor, clave en el Keychain, código abierto. Explicarlo
   claro, sin exagerar.
3. **Enseñar antes de pedir**: que se vea qué datos da y cómo queda antes de pedir ningún paso.
4. **Honestidad con los límites**: decir qué no ofrece la API, qué depende del reloj y qué decide iOS.

## Accessibility & Inclusion

Uso mayoritario desde el móvil. La web ya cuida lectores de pantalla (anuncios del botón de copiar para VoiceOver,
`aria-label` traducidos); mantener ese nivel en los dos idiomas.
