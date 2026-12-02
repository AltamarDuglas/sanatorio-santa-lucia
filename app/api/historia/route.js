import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createRequire } from "node:module";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const assetsDir = path.join(process.cwd(), "public", "assets");
const storyFile = path.join(assetsDir, "historia-datos.js");
// Se cargan los mismos módulos que usa el navegador (formato CommonJS/global), sin empaquetarlos.
const storyFormat = createRequire(path.join(assetsDir, "x.js"))(path.join(assetsDir, "archivo-historia.js"));

const send = (status, obj) =>
  Response.json(obj, { status, headers: { "Cache-Control": "no-store" } });

export async function GET() {
  try {
    return send(200, storyFormat.decode(fs.readFileSync(storyFile, "utf8")));
  } catch {
    return send(400, { error: "Solicitud no válida." });
  }
}

export async function POST(req) {
  try {
    // Guardar solo se permite con el editor local (npm run editor / «Abrir mapa de decisiones.cmd»),
    // que escucha únicamente en 127.0.0.1.
    const host = req.headers.get("host") || "";
    if (
      process.env.EDITOR_LOCAL !== "1" ||
      !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host) ||
      req.headers.get("origin") !== "http://" + host
    )
      return send(403, { error: "Para guardar, abre el editor en localhost." });

    const raw = await req.text();
    if (raw.length > 12 * 1024 * 1024) throw Error("Mensaje demasiado grande.");
    const { anterior, mapa } = JSON.parse(raw || "{}");
    storyFormat.validate(mapa);
    // Releer después de recibir el cuerpo evita sobrescribir otro guardado concurrente.
    if (JSON.stringify(storyFormat.decode(fs.readFileSync(storyFile, "utf8"))) !== JSON.stringify(anterior))
      return send(409, { error: "Otra ventana cambió el mapa. Recarga antes de guardar." });
    const tmp = storyFile + "." + crypto.randomUUID() + ".tmp";
    try {
      fs.writeFileSync(tmp, storyFormat.encode(mapa), { flag: "wx" });
      fs.renameSync(tmp, storyFile);
    } finally {
      if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
    }
    return send(200, { ok: true });
  } catch {
    return send(400, { error: "Solicitud no válida." });
  }
}
