// Abre el mapa de decisiones: arranca Next en 127.0.0.1:43186 con guardado habilitado
// y abre el navegador cuando responde (si ya estaba abierto, solo abre el navegador).
import { spawn } from "node:child_process";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const port = 43186;
const base = `http://127.0.0.1:${port}`;
const url = base + "/editor.html";
const projectId = crypto.createHash("sha256").update(root).digest("hex").slice(0, 16);

const health = async () => {
  try {
    const r = await fetch(base + "/api/health");
    return (await r.json()).projectId === projectId;
  } catch {
    return false;
  }
};
const open = () => {
  console.log("Santa Lucía en " + url);
  if (process.platform === "win32")
    spawn("rundll32.exe", ["url.dll,FileProtocolHandler", url], { windowsHide: true, stdio: "ignore", detached: true }).unref();
};

if (await health()) {
  open();
} else {
  const next = path.join(root, "node_modules", "next", "dist", "bin", "next");
  const child = spawn(process.execPath, [next, "dev", "-H", "127.0.0.1", "-p", String(port)], {
    cwd: root,
    stdio: "inherit",
    env: { ...process.env, EDITOR_LOCAL: "1" },
  });
  child.on("exit", (code) => process.exit(code ?? 0));
  for (let i = 0; i < 120; i++) {
    await new Promise((r) => setTimeout(r, 1000));
    if (await health()) {
      // Precarga la página para que la primera compilación no la vea el usuario a medias.
      await fetch(url).catch(() => {});
      open();
      break;
    }
  }
}
