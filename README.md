# sanatorio-santa-lucia

**El Turno Nocturno** — juego de cartas de terror (Sanatorio Santa Lucía), en Next.js + React.

## Uso

```bash
npm install
npm run dev        # juego en http://localhost:3000
npm run editor     # mapa de decisiones con guardado, en http://127.0.0.1:43186/editor.html
npm run build && npm start   # producción
```

En Windows también puedes abrir **«Abrir mapa de decisiones.cmd»**.

## Estructura

- `app/page.jsx` — pantalla del juego (`/` y `/index.html`).
- `app/editor/page.jsx` — mapa de decisiones (`/editor` y `/editor.html`).
- `app/api/historia/route.js` — lee y guarda `public/assets/historia-datos.js`. Guardar solo funciona con `npm run editor` (escucha en 127.0.0.1).
- `components/LegacyScripts.jsx` — carga en orden los scripts originales del juego.
- `public/assets/` — scripts, estilos e imágenes del juego, sin cambios.
- `legacy-online/` — versión anterior con servidor Node propio y modo multijugador (no la usa la versión actual).
- `arte/`, `version-anterior/` — material de trabajo.

## Créditos

- `public/assets/lapiz-escribiendo.mp3`: «pencil_write» del pack [Pencil Sounds](https://opengameart.org/node/132692) en OpenGameArt, licencia CC0.
- Las escenas de la noche 1 (incluidas la farola y la reja) se generan con `python arte/noche-1/maqueta.py`.
