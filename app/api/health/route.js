import crypto from "node:crypto";
export const dynamic = "force-dynamic";
const projectId = crypto.createHash("sha256").update(process.cwd()).digest("hex").slice(0, 16);
export function GET() {
  return Response.json({ ok: true, projectId }, { headers: { "Cache-Control": "no-store" } });
}
