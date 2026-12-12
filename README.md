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
- `public/assets/` — scripts, estilos e imágenes del juego.
- `legacy-online/` — versión anterior con servidor Node propio y modo multijugador (no la usa la versión actual).
- `arte/`, `version-anterior/` — material de trabajo.

## Escenario y fotografía

- [Plano por plantas](arte/noche-1/plano.png) y [hoja de contactos de cámaras](arte/noche-1/recepcion-y-patio.png).
- `arte/noche-1/sanatorio.obj` y `arte/noche-1/lazaro.obj` contienen las mallas low poly. `camaras.json` registra la posición, la mira, el campo de visión horizontal y el estado de cada toma. Las coordenadas están en metros, con Y como altura.
- Con NumPy y Pillow instalados, `python arte/noche-1/maqueta.py` reconstruye las mallas, el plano y las referencias PNG. También acepta nombres de cámara, por ejemplo `python arte/noche-1/maqueta.py gato telefono`.
- `public/assets/sanatorio/` contiene las placas fotográficas en WebP, generadas con ImageGen. Las variantes reutilizan la cámara cuando cambia el estado de un objeto. `Cartas.artFile()` vincula cartas, resultados y finales a sus placas.

El celador juega solo: los vivos llegan por radio o teléfono y lo demás son rastros. Lo ocurrido en noviembre de hace cuarenta años solo se insinúa. Las noches 1 y 2 tienen acertijos (la clave de golpes, la cama de Inés, el plano del pabellón y el lado de los pasos) y sustos diferidos (`late` en las cartas, `LATE_SFX` en `solo.js`). Las noches 3 a 5 esperan su reescritura según [las pautas](arte/pautas-noches-3-a-5.md).

La primera noche fija doce rondas en orden. La lluvia y el pestillo hacen verosímil el primer ruido. El agua que retrocede explica cómo aparece el zapato, y el patrón de timbres enlaza la llamada con la reja. Las decisiones determinan qué pruebas guarda el guardia y cuánto llega a saber de Inés.

Para continuar, conviene asignar cámara y estado de los objetos antes de encargar cada placa. Para un cambio de luz o de utilería, se puede partir de la toma fotográfica aprobada y usar la maqueta para comprobar el encuadre. Los embeddings podrían servir para buscar escenas por tema cuando crezca el archivo. La posición de puertas, objetos y cámaras se consulta directamente en el modelo.

El lenguaje visual de las placas es fotografía ambiental de un sanatorio desgastado, con cámara digital compacta de 2004, luz práctica ámbar y sombras verde grisáceas. Cada generación usa la cámara low poly como referencia de perspectiva y escala, y las fotos aprobadas como referencia de material cuando hay variantes. Las placas se encuadran sin personas, manos, retratos, siluetas ni reflejos humanos. Lázaro se interpreta como un gato negro doméstico de pelo corto con chapa redonda de latón.

## Créditos

- `public/assets/lapiz-escribiendo.mp3`: «pencil_write» del pack [Pencil Sounds](https://opengameart.org/node/132692) en OpenGameArt, licencia CC0.

Sonidos de `public/assets/sonidos/`: grabaciones de [Freesound](https://freesound.org) con licencia CC0, recortadas y normalizadas. El juego los carga en `interfono.js` y, si alguno no carga, usa el sonido sintetizado.

- `telefono`: «Telephone Ring (old German W48)» de meisterleise ([#332073](https://freesound.org/s/332073/)).
- `estatica`: «Radio Static» de JovianSounds ([#524204](https://freesound.org/s/524204/)).
- `squelch`: «Radio Sign Off / Squelch» de JovianSounds ([#524205](https://freesound.org/s/524205/)).
- `vibrar`: «Vibrating Mobile Phone 2 x 1500ms» de ThePacifist ([#349483](https://freesound.org/s/349483/)).
- `maullido`: «cat meow» de tuberatanka ([#110011](https://freesound.org/s/110011/)).
- `bufido`: «catHisses1» de Zabuhailo ([#146963](https://freesound.org/s/146963/)).
- `ronroneo`: «Cat purr» de Trautwein ([#260881](https://freesound.org/s/260881/)).
- `lluvia`: «Rain from inside» de allrealsound ([#161705](https://freesound.org/s/161705/)).
- `trueno`: «thunder» de netaj ([#193170](https://freesound.org/s/193170/)).
- `golpe`: «hit - metallic - metal gate» de Anthousai ([#406557](https://freesound.org/s/406557/)).
- `golpes`: «hard knocking metal door» de gamer500 ([#679321](https://freesound.org/s/679321/)).
- `reja`: «Rattling at an iron gate» de launemax ([#274766](https://freesound.org/s/274766/)).
- `pasos`: «STEPS IN CORRIDOR» de colo777 ([#251435](https://freesound.org/s/251435/)).
- `arrastre`: «chair dragged» de jar jar vince ([#186437](https://freesound.org/s/186437/)).
- `ruedas`: «Squeaky Metal Wheels in Busy Space» de craigsmith ([#482744](https://freesound.org/s/482744/)).
- `goteo`: «Water Dripping on Water» de ftpalad ([#119938](https://freesound.org/s/119938/)).
- `desague`: mezcla de «Water_in_storm_drain» de Nililh ([#792371](https://freesound.org/s/792371/)) y «Storm Drain After Rain» de HECKFRICKER ([#723698](https://freesound.org/s/723698/)).
- `papel`: «rustling paper» de keweldog ([#181774](https://freesound.org/s/181774/)).
- `pagina`: «PageRustle» de Tomoyo Ichijouji ([#211246](https://freesound.org/s/211246/)).
- `cinta`: «Tape Hiss» de D.S.G. ([#241415](https://freesound.org/s/241415/)).
- `respiracion`: «Frightened Breathing» de nickrave ([#112557](https://freesound.org/s/112557/)). Ya no se usa: la respiración se sintetiza (`breathe`), adulta y lenta.
- `exterior`: «AMB_Ext_Rain_Courtyard_Close_002» de conleec ([#149237](https://freesound.org/s/149237/)).
- `cajon`: «Wooden drawer in old kitchen cabinet open» de Davor ([#383157](https://freesound.org/s/383157/)).
- `fluorescente`: «Faulty Fluorescent Light Starter & Hum» de EverydaySounds ([#125064](https://freesound.org/s/125064/)).
- `chispas`: «Electric Sparks» de kev_durr ([#396470](https://freesound.org/s/396470/)).
- `latido`: «Single Heartbeat Clean» de Lunardrive ([#22440](https://freesound.org/s/22440/)).
- `campana`: «funeral bell» de aoristos ([#329324](https://freesound.org/s/329324/)).
- `ascensor`: «Creepy old elevator 2» de bassboybg ([#218928](https://freesound.org/s/218928/)).
- `cafetera`: «Coffee machine steam» de gerardcatala ([#153290](https://freesound.org/s/153290/)).
- `portazo`: «Metal Door Slam» de Lunardrive ([#48980](https://freesound.org/s/48980/)).
- `descolgar, colgar`: «Foley_Phone_Old_PickUp_HangUp» de Nox_Sound ([#559475](https://freesound.org/s/559475/)).
- `organo`: «Cathedral Organ» de Beetlemuse ([#527206](https://freesound.org/s/527206/)).
- `whoosh`: «Swipe Whoosh» de qubodup ([#60007](https://freesound.org/s/60007/)).
- `ines`: «Little Girl is Scared» de mvVoiceActing ([#219771](https://freesound.org/s/219771/)), con filtro de teléfono.
- `ines2`: «Come out and play with me creepy» de AlucardsBride ([#179661](https://freesound.org/s/179661/)), con el mismo tratamiento.
  Ya no se usan. Las voces de las llamadas (`murmur` en `interfono.js`) son trozos de `nota.wav` al revés y desordenados, con otro tono, pasados por el parlante de un celular con eco: se oye que alguien habla, no qué dice.

Sonido 3D: cada efecto tiene lugar (lado, distancia, altura, delante o detrás) y se ubica con HRTF; algunos se mueven (el carrito, los pasos). La lluvia no es un bucle: tres capas tocan trozos distintos de la grabación con fundidos, con intensidad variable, ráfagas, goterones y gotas en el vidrio.
