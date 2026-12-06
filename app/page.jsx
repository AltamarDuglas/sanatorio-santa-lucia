import LegacyScripts from "@/components/LegacyScripts";

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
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
  "/assets/solo.js",
];

export default function Juego() {
  return (
    <>
      <link rel="stylesheet" href="/assets/turno.css" precedence="default" />
      <header className="top">
        <span className="brand"><img src="assets/vigilia.svg" alt="" /><span>SANATORIO STA. LUCÍA</span></span>
        <nav>
          <a href="editor.html" className="editor-link">Mapa de decisiones</a>
          <button type="button" id="fileBtn">Expediente</button>
          <button type="button" id="quieter" aria-label="Bajar volumen del juego">?</button>
          <button type="button" id="louder" aria-label="Subir volumen del juego">+</button>
          <button type="button" id="sound" aria-pressed="false">Sonido: no</button>
        </nav>
      </header>

      <dialog id="guide" aria-labelledby="guideTitle">
        <h2 id="guideTitle">Antes de fichar</h2>
          <div className="howto">
            <p>Desliza cada carta a la izquierda o a la derecha para decidir. Cada decisión mueve tus cuatro barras:</p>
            <ul>
              <li><b>Luz</b>: el generador. Sin luz, a oscuras. Demasiada, todo arde.</li>
              <li><b>Nervios</b>: con pánico huyes hacia donde no debes. Con demasiada calma, te duermes.</li>
              <li><b>Puertas</b>: si lo abres todo, entran. Si lo sellas todo, te encierras con lo que ya está dentro.</li>
              <li><b>Empresa</b>: si Ortega te odia, te despide. Si te adora, te hace fijo. Para siempre.</li>
            </ul>
            <p>Si una barra llega al vacío o al tope, pierdes el turno y llega otro guardia.</p>
          </div>
        <button className="big" id="guideClose" autoFocus>Entendido</button>
      </dialog>
      <output id="volumeNotice" hidden></output>
      <main>
        {/* Título */}
        <section className="screen title" id="sTitle">
          <img className="logo" src="assets/titulo.png" alt="El Turno Nocturno" />
          <p className="tagline">Cinco noches. Cuatro cosas que vigilar. Una niña que nadie sacó del sótano.</p>
          <button type="button" id="guideOpen">C?mo jugar</button>
          <div className="titlebtns">
            <button type="button" className="big" id="continue" hidden></button>
            <button type="button" className="big" id="play">Empezar el turno</button>
          </div>
        </section>

        {/* Juego */}
        <section className="screen game" id="sGame" hidden>
          <div className="meters" id="meters"></div>
          <div className="hud"><span id="hudNight"></span><strong id="hudTime"></strong><span id="hudGuard"></span></div>
          <div className="prompt" aria-live="polite">
            <p className="result" id="result"></p>
            <p className="text" id="text"></p>
          </div>
          <div id="incoming" hidden>
            <div className="device-scene"><img id="deviceImage" alt="" /><button type="button" id="deviceTarget"><span aria-hidden="true"></span></button></div>
            <button type="button" id="ignoreCall" hidden></button>
          </div>
          <div className="table" id="decisionTable">
            <div className="deck" aria-hidden="true"></div>
            <div className="card" id="card" tabIndex={0} aria-describedby="text">
              <div className="art" id="art"></div>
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

        {/* Paneles: noche, amanecer, final */}
        <section className="screen panel" id="sPanel" hidden>
          <div className="panelart" id="pArt"></div>
          <div className="panelcopy">
            <p className="kicker" id="pKicker"></p>
            <h2 id="pTitle"></h2>
            <p id="pText"></p>
            <p className="note" id="pNote"></p>
            <div className="panelbtns" id="pBtns"></div>
          </div>
        </section>
      </main>

      <dialog id="file" aria-labelledby="fileTitle">
        <div className="filehead"><h2 id="fileTitle">Expediente</h2><button type="button" id="fileClose" aria-label="Cerrar">✕</button></div>
        <div id="fileBody"></div>
      </dialog>
      <div className="flash" id="flash" aria-hidden="true"></div>

      <LegacyScripts src={SCRIPTS} />
    </>
  );
}
