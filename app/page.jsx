import LegacyScripts from "@/components/LegacyScripts";

export const viewport = {
  width: "device-width",
  initialScale: 1,
  // Ocupa la pantalla entera, también bajo el notch o la cámara; el CSS respeta las zonas seguras.
  viewportFit: "cover",
  themeColor: "#0d0e0d",
};

export const metadata = {
  title: "El Turno Nocturno",
  icons: { icon: { url: "/assets/vigilia.svg", type: "image/svg+xml" } },
};

const SCRIPTS = [
  "/assets/interfono.js",
  "/assets/cartas.js",
  "/assets/historia-datos.js",
  "/assets/historia.js",
  "/assets/turno.js",
  "/assets/incidentes.js",
  "/assets/solo.js",
];

function Icon({ d }) {
  return <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;
}

const speaker = "M11 4 5.5 9H2v6h3.5l5.5 5z M15 9q3 3 0 6 M18 5q7 7 0 14";

function Press({ id, hidden }) {
  return (
    <aside className="clipping" id={id} hidden={hidden} aria-label="Nota sobre esta historia">
      <details>
        <summary>Nota sobre esta historia</summary>
        <p>El 13 de noviembre de 1985, la erupción del Nevado del Ruiz provocó una avalancha que arrasó Armero, Tolima. El Libro Rojo recoge registros de atención a menores afectados. Cuarenta años después, el ICBF entregó el documento al Archivo General de la Nación para su conservación.</p>
        <p>Inés, el Sanatorio Santa Lucía y su libro de turnos son ficticios.</p>
        <a href="https://www.noticiasrcn.com/colombia/icbf-entrega-en-armero-el-libro-rojo-un-archivo-sobre-los-ninos-sobrevivientes-a-la-tragedia-960028" target="_blank" rel="noopener noreferrer">Noticia sobre el Libro Rojo ↗</a>
        <a href="https://www.icbf.gov.co/noticias/bienestar-familiar-aporta-su-memoria-institucional-para-las-familias-que-aun-buscan" target="_blank" rel="noopener noreferrer">Comunicado del ICBF ↗</a>
      </details>
    </aside>
  );
}

function Guide() {
  return (
    <dialog id="guide" aria-labelledby="guideTitle">
      <div className="filehead">
        <h2 id="guideTitle">Antes de fichar</h2>
        <button type="button" id="guideClose" aria-label="Cerrar instrucciones">✕</button>
      </div>
      <div className="guidebody">
        <div className="briefing">
          <span className="kicker">Noches 1 y 2 · celador nocturno</span>
          <p>De 23:00 a 06:00 estás solo en el Santa Lucía. Desliza cada carta, elige un botón o pulsa dos veces la misma flecha. Toca los aparatos que suenan.</p>
          <p>Algunas escenas piden resolver algo: recuerda números, golpes y de dónde vienen los ruidos. Si un indicador llega a 0 o a 100, otro celador repite la noche.</p>
          <p className="mandatory">Se juega obligatoriamente en pantalla completa y con audífonos: el sonido es 3D y te dice si algo está detrás, arriba o abajo. Si sales de pantalla completa, el turno se detiene.</p>
          <details>
            <summary>Cómo leer los cuatro indicadores</summary>
            <ul>
              <li><b>Luz.</b> Mantén el generador entre el apagón y la sobrecarga.</li>
              <li><b>Nervios.</b> El pánico y el sueño te dejan fuera de juego.</li>
              <li><b>Puertas.</b> Evita dejar todo abierto o encerrarte.</li>
              <li><b>Empresa.</b> Ortega puede despedirte o hacerte fijo para siempre.</li>
            </ul>
            <p>Al inclinar la carta, los indicadores afectados se estremecen y muestran un punto; uno grande anuncia un cambio mayor. Al decidir, lo que baja se parte y lo que sube se alumbra. Cada placa dice cómo está. Las pruebas que guardes aparecen en el expediente.</p>
          </details>
        </div>
        <div className="calibration">
          <div className="guideRow">
            <label className="check"><input type="checkbox" id="guideSound" defaultChecked /> Sonido</label>
            <button type="button" id="testSound"><Icon d="M3 16v-4a9 9 0 0 1 18 0v4 M3 14h4v7H5a2 2 0 0 1-2-2z M21 14h-4v7h2a2 2 0 0 0 2-2z" /> Probar audio</button>
          </div>
          <p id="testState" role="status">Usa audífonos a un volumen cómodo para ubicar los pasos alrededor tuyo.</p>
          <label className="scale" htmlFor="guideVolume">Volumen del juego <output id="volValue" /></label>
          <input id="guideVolume" type="range" min="0" max="100" step="5" defaultValue="65" />
          <div className="lightCheck">
            <div className="exposure" aria-hidden="true"></div>
            <div>
              <label className="scale" htmlFor="brightness">Brillo <output id="lightValue" /></label>
              <input id="brightness" type="range" min="65" max="155" step="5" defaultValue="100" />
              <p>Ajusta hasta distinguir la reja.</p>
            </div>
          </div>
          <label className="check"><input type="checkbox" id="incidentsOn" defaultChecked /> Sustos e interferencias</label>
          <p>Incluye apagones simulados, cambios de luz y variaciones del audio del juego. Puedes desactivarlos en Ajustes.</p>
          <button type="button" className="expand" id="guideFull" hidden>Pantalla completa</button>
          <p id="fullHint" role="status" hidden></p>
        </div>
      </div>
      <div className="guidefoot">
        <button className="big ghost" type="button" id="backToTitle" hidden>Volver al título</button>
        <button className="big" type="button" id="guideStart">Entendido</button>
      </div>
    </dialog>
  );
}

export default function Juego() {
  return (
    <>
      <link rel="stylesheet" href="/assets/turno.css" precedence="default" />
      <div id="backdrop" aria-hidden="true" />
      <header className="top" id="toolbar">
        <div className="brand"><img src="/assets/vigilia.svg" alt="" /><span>Sanatorio Sta. Lucía</span></div>
        <nav aria-label="Controles del juego">
          <button type="button" id="fileBtn"><Icon d="M3 6h7l2 2h9v12H3z M3 6V4h7l2 2h7v2" />Expediente</button>
          <div className="volumeKeys">
            <button type="button" id="quieter" aria-label="Bajar volumen del juego">−</button>
            <button type="button" id="sound" aria-label="Sonido del juego" aria-pressed="false">
              <Icon d={speaker} />
              <i aria-hidden="true" />
            </button>
            <button type="button" id="louder" aria-label="Subir volumen del juego">+</button>
          </div>
          <button type="button" id="settings" aria-label="Ajustes e instrucciones" title="Ajustes e instrucciones"><Icon d="M3 6h3m5 0h10M3 18h10m5 0h3M3 12h11m5 0h2 M10 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M18 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M17 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0" /></button>
          <button type="button" id="fullscreen" aria-label="Entrar en pantalla completa" title="Pantalla completa" hidden><Icon d="M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6" /></button>
        </nav>
      </header>
      <Guide />
      <output id="volumeNotice" aria-label="Volumen del juego" hidden>
        <span className="track"><i /></span><Icon d={speaker} />
        <span id="volPercent" />
      </output>
      <main>
        <section className="screen title" id="sTitle">
          <p className="dateline">Sanatorio Santa Lucía <span>13 de noviembre</span></p>
          <h1><img className="logo" src="/assets/titulo.png" alt="El Turno Nocturno" /></h1>
          <p className="tagline">Treinta personas subieron a la buseta.<br />¿Quién quedó tocando el vidrio?</p>
          <div className="titlebtns">
            <button type="button" className="big" id="continue" hidden></button>
            <button type="button" className="big" id="play">Nueva campaña</button>
            <button type="button" className="big ghost" id="guideOpen">Cómo jugar</button>
          </div>
          <div className="titlefoot">
            <p>Ficción. El sanatorio y sus personajes son imaginarios.</p>
            <a href="/editor.html" className="editor-link">Mapa de decisiones ↗</a>
          </div>
        </section>

        <section className="screen game" id="sGame" hidden>
          <div className="meters" id="meters"></div>
          <div className="hud"><span id="hudNight"></span><strong id="hudTime"></strong><span id="hudGuard"></span></div>
          <div className="prompt" aria-live="polite">
            <p className="result" id="result"></p>
            <p className="text" id="text"></p>
            <Press id="pressScene" hidden />
          </div>
          <div id="incoming" hidden>
            <div className="device-scene">
              <img id="deviceImage" alt="" />
              <button type="button" id="deviceTarget">
                <span className="lamp" aria-hidden="true"></span>
                <span className="phoneScreen" aria-hidden="true" hidden>
                  <span id="phoneTime" />
                  <strong>Mamá</strong>
                  <span className="waveform">{[2,4,7,3,6,11,8,4,6,3,8,12,4,2,6,3,4].map((h,i) => <i key={i} style={{height:h*2}} />)}</span>
                  <span>Nota de voz</span>
                  <span className="playNote">▶</span>
                </span>
              </button>
            </div>
            <button type="button" id="ignoreCall" className="big ghost" hidden></button>
          </div>
          <div className="table" id="decisionTable">
            <div className="deck" aria-hidden="true"></div>
            <div className="card" id="card" tabIndex={0} aria-describedby="text">
              <div className="art" id="art"></div>
              <div id="disturbance" aria-hidden="true" hidden></div>
              <div className="scan"></div>
              <span className="choice" id="choice"></span>
              <span className="inscription" id="inscription" hidden></span>
              <span className="who" id="who"></span>
            </div>
          </div>
          <div className="actions" id="decisionActions">
            <button type="button" className="act" id="bL" data-side="L"><kbd>←</kbd><span></span></button>
            <button type="button" className="act" id="bR" data-side="R"><span></span><kbd>→</kbd></button>
          </div>
          <ul className="items" id="items" aria-label="Objetos"></ul>
        </section>

        <section className="screen panel" id="sPanel" hidden>
          <div className="panelart" id="pArt">
            <div id="glassWriting" aria-hidden="true" hidden>
              <svg viewBox="0 0 327 105" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
                <path pathLength="1" d="M51 15 16 17Q15 56 13 86L49 84 M15 50 43 48" />
                <path pathLength="1" d="M101 27C95 9 66 12 65 34S106 51 100 72Q91 96 61 77" />
                <path pathLength="1" d="M116 91 119 20C163 9 167 60 119 55" />
                <path pathLength="1" d="M205 19 170 22 167 92 202 89 M169 54 195 53" />
                <path pathLength="1" d="M219 90 223 16C270 7 265 54 223 52L258 88" />
                <path pathLength="1" d="M308 20 276 21 273 88 312 90 M275 52 303 49" />
              </svg>
            </div>
          </div>
          <div className="panelcopy">
            <p className="kicker" id="pKicker"></p>
            <h2 id="pTitle"></h2>
            <p id="pText"></p>
            <p className="note" id="pNote"></p>
            <Press id="pressPanel" hidden />
            <div className="panelbtns" id="pBtns"></div>
          </div>
        </section>
      </main>

      <dialog id="file" aria-labelledby="fileTitle">
        <div className="filehead"><h2 id="fileTitle">Expediente</h2><button type="button" id="fileClose" aria-label="Cerrar">✕</button></div>
        <Press id="pressFile" hidden />
        <div id="fileBody"></div>
      </dialog>
      <dialog id="blackout" aria-label="Se apaga el celular">
        <button type="button" id="backToDesk" aria-label="Volver al escritorio">
          <span className="dead" aria-hidden="true"></span>
          <span className="returnHint">Volver al escritorio</span>
        </button>
      </dialog>
      <dialog id="knock" aria-labelledby="knockTitle">
        <div className="filehead">
          <h2 id="knockTitle">Sobre el vidrio</h2>
          <button id="knockClose" type="button" aria-label="Volver a la carta">✕</button>
        </div>
        <div className="knockbody">
          <p>Repite la clave de mamá en el celular apagado.</p>
          <div id="knockPattern" aria-hidden="true"><i /><i /><i /><i /></div>
          <p id="knockStatus" role="status">Tres golpes cortos y uno largo.</p>
          <div className="actions">
            <button type="button" className="big ghost" id="tapShort">Corto</button>
            <button type="button" className="big ghost" id="tapLong">Largo</button>
          </div>
        </div>
      </dialog>
      <dialog id="puzzle" aria-labelledby="puzzleTitle">
        <div className="filehead">
          <h2 id="puzzleTitle"></h2>
          <button id="puzzleClose" type="button" aria-label="Volver a la carta">✕</button>
        </div>
        <div className="puzzlebody">
          <p id="puzzlePrompt"></p>
          <ol id="puzzleSheet" aria-label="Plano del pabellón" hidden></ol>
          <output id="puzzleDisplay" aria-live="off"></output>
          <div className="keypad" id="keypad">
            {["1","2","3","4","5","6","7","8","9","borrar","0","ok"].map(k => (
              <button type="button" key={k} data-key={k} aria-label={k === "borrar" ? "Borrar" : k === "ok" ? "Confirmar" : k}>
                {k === "borrar" ? "←" : k === "ok" ? "✓" : k}
              </button>
            ))}
          </div>
          <p id="puzzleStatus" role="status"></p>
        </div>
      </dialog>
      {/* Avisos propios del juego: los del navegador sacan de pantalla completa. */}
      <dialog id="gate" aria-labelledby="gateTitle">
        <div className="gatebody">
          <span className="kicker">Turno detenido</span>
          <h2 id="gateTitle">Pantalla completa</h2>
          <p>Este juego se juega obligatoriamente en pantalla completa. Mientras no vuelvas, el turno queda en pausa.</p>
          <button type="button" className="big" id="gateGo">Volver a pantalla completa</button>
          <p id="gateHint" role="status"></p>
        </div>
      </dialog>
      <dialog id="ask" aria-labelledby="askTitle">
        <div className="gatebody">
          <h2 id="askTitle">¿Reemplazar la campaña?</h2>
          <p>Se pierde el turno en curso. Los finales descubiertos se conservan.</p>
          <div className="askbtns">
            <button type="button" className="big ghost" id="askNo">Cancelar</button>
            <button type="button" className="big" id="askYes">Reemplazar</button>
          </div>
        </div>
      </dialog>
      <div className="flash" id="flash" aria-hidden="true"></div>
      <canvas id="damage" aria-hidden="true" />
      <LegacyScripts src={SCRIPTS} />
    </>
  );
}
