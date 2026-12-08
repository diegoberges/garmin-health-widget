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

## Puesta en marcha (WIP)

1. Crea tu clave en Garmin Connect → *Settings → Personal API Key* (caducidad: 1 año recomendado). Se muestra una sola vez.
2. *(pendiente)* Copia el script de `scriptable/` a la app Scriptable.
3. *(pendiente)* La primera vez que lo ejecutes, pega la clave; se guarda en el Keychain del iPhone.
4. Añade un widget de Scriptable a la pantalla de inicio o de bloqueo y selecciona el script.

## Seguridad

La clave **nunca** se guarda en este repo. Si se filtra, bórrala en Garmin Connect: se invalidan la clave y todos sus tokens.

## Estado

- [ ] Script de exploración de la API (qué métricas devuelve)
- [ ] Widget de pantalla de bloqueo (Body Battery)
- [ ] Widget rectangular (sueño, HRV, estrés)
- [ ] Widget mediano de pantalla de inicio
