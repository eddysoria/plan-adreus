# Plan Bíblico ADReus · web instalable (PWA) · v1.1.3

App sencilla para seguir el plan de lectura anual de la iglesia. Muestra qué toca leer cada día, abre la lectura en la Biblia Reina‑Valera 1960 y la lee en voz alta con la voz del teléfono. Funciona sin conexión y guarda el progreso solo en el teléfono.

## Qué hay en esta carpeta
| Archivo | Para qué sirve |
|---|---|
| `index.html`, `app.css`, `app.js` | La app (sin dependencias, sin compilar) |
| `sw.js` | Guarda la app en el teléfono para usarla sin conexión |
| `manifest.webmanifest`, `icons/` | Nombre, icono y modo «app» al instalarla |
| `data/plan.json` | Los 365 días del plan (revisado: cubre los 31 102 versículos una vez) |
| `data/rvr1960.json` | Biblia RVR1960 limpia (de `bible-json`, con 3 correcciones) |
| `fonts/` | Figtree y Newsreader, las mismas de BIBLEDEN |

## Cómo publicarla (10 minutos)
La app necesita una dirección **https** para instalarse y funcionar sin conexión. No hace falta anunciarla en ningún sitio: solo la conocerá quien reciba el enlace.

**Opción A · Netlify (la más fácil)**
1. Entra en https://app.netlify.com/drop e inicia sesión (cuenta gratuita).
2. Arrastra **esta carpeta entera** a la página.
3. En «Site configuration › Change site name» ponle un nombre, por ejemplo `plan-adreus`. La dirección quedará `https://plan-adreus.netlify.app`.

**Opción B · GitHub Pages**
1. Crea un repositorio y sube el contenido de esta carpeta a la raíz.
2. Settings › Pages › Deploy from a branch › `main` / `root`.

## Cómo actualizarla
1. Cambia lo que necesites (por ejemplo `data/plan.json`).
2. En `sw.js`, sube la versión: `const CACHE='adreus-v1.0.1';` (si no, los teléfonos seguirán con la copia antigua).
3. Vuelve a publicar. Los teléfonos se actualizan solos la siguiente vez que abran la app con conexión.

## Cambios
- **1.1.3**: si la voz no suena, el aviso explica qué hacer: actualizar Chrome en la Play Store y volver a abrir la app.
- **1.1.2**: la voz se puede cambiar desde el lector (botón Aa › Voz). Al probar una voz que no suena, la app lo dice.
- **1.1.1**: la voz ya no se queda parada en algunos Android: si la voz elegida falla o no arranca, reintenta sola con la voz del sistema y después a velocidad normal. Si aun así no puede, el aviso dice el motivo.
- **1.1.0**: nueva pestaña **Biblia** para leer libremente: seguir leyendo, libros del Antiguo y Nuevo Testamento, capítulos, lector con voz (al terminar un capítulo sigue con el siguiente).
- **1.0.4**: al marcar un día en Plan, la pantalla ya no salta al principio del mes.
- **1.0.3**: la lista de voces muestra todas las instaladas, agrupadas por idioma (español primero) y ayuda para instalar más.
- **1.0.2**: copia de seguridad («Guardar copia» y «Recuperar copia» en Ajustes), aviso mensual en Hoy y almacenamiento persistente.
- **1.0.1**: «Años anteriores» en Plan (consulta de 2026 y siguientes) y «Marcar como leído hasta hoy» en Ajustes, con «Deshacer».
- **1.0.0**: primera versión.

## Reglas de fechas
- El plan se busca por **mes y día**: el 1 de enero siempre es Génesis 1–2, en cualquier año.
- El día de la semana se calcula con el año actual.
- **29 de febrero** (2028, 2032…): «Día para ponerte al día», sin lectura nueva; el 1 de marzo sigue el plan.
- El progreso se guarda por año: cada 1 de enero se empieza de cero.

## Si alguien pierde su progreso
En **Ajustes › Recuperar copia** elige el archivo `progreso-adreus-AAAA-MM-DD.json` que guardó (por ejemplo, el que se envió por WhatsApp). La copia se suma a lo que ya haya marcado; no borra nada.

## Probarla en el ordenador
```
cd esta-carpeta
python -m http.server 8080
```
y abre http://localhost:8080

## Aviso
Texto bíblico Reina‑Valera 1960 © Sociedades Bíblicas Unidas. Uso interno de la iglesia; no publicar la dirección en abierto.
