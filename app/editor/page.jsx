import LegacyScripts from "@/components/LegacyScripts";

export const metadata = {
  title: "Mapa de decisiones · Santa Lucía",
  icons: { icon: "/assets/vigilia.svg" },
};

const SCRIPTS = [
  "/assets/cartas.js",
  "/assets/historia-datos.js",
  "/assets/historia.js",
  "/assets/archivo-historia.js",
  "/assets/editor.js",
];

export default function Editor() {
  return (
    <>
      <link rel="stylesheet" href="/assets/editor.css" precedence="default" />
      <header>
        <div><small>SANATORIO SANTA LUCÍA</small><h1>Mapa de decisiones</h1></div>
        <div className="tools"><a href="index.html" target="_blank" rel="noopener">Abrir juego ↗</a><button id="save" disabled>Guardar en el juego</button></div>
      </header>
      <main>
        <aside><label>Noche<select id="night"></select></label><nav id="nodes" aria-label="Escenas de la noche"></nav></aside>
        <section id="workspace"><div id="scene"></div><div id="branches"></div><p id="status" role="status" aria-live="polite"></p></section>
      </main>
      <dialog id="create">
        <form method="dialog">
          <h2>Nueva escena</h2>
          <label>Nombre<input id="newName" maxLength={90} required /></label>
          <label>Imagen de referencia<select id="newArt"></select></label>
          <div className="tools"><button value="cancel" formNoValidate>Cancelar</button><button value="ok">Crear y conectar</button></div>
        </form>
      </dialog>

      <LegacyScripts src={SCRIPTS} />
    </>
  );
}
