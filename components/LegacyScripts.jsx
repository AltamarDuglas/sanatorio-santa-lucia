"use client";
import { useEffect } from "react";

// Carga los scripts originales (sin modificar) en orden, como hacían las etiquetas <script defer>.
// Son scripts clásicos que comparten globales (Cartas, Historia, HistoriaDatos…), así que
// se insertan como <script> normales una sola vez por página.
export default function LegacyScripts({ src }) {
  useEffect(() => {
    const key = "__legacyScripts:" + src.join(",");
    if (window[key]) return; // evita la doble ejecución de StrictMode en desarrollo
    window[key] = true;
    (async () => {
      for (const file of src) {
        await new Promise((resolve, reject) => {
          const s = document.createElement("script");
          s.src = file;
          s.async = false;
          s.onload = resolve;
          s.onerror = () => reject(new Error("No se pudo cargar " + file));
          document.body.appendChild(s);
        });
      }
    })().catch((e) => console.error(e));
  }, [src]);
  return null;
}
