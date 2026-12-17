import { getDb } from "@/lib/db";
import { currentActor } from "@/lib/session";
import { accessRecord, readObject } from "@/lib/store";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const actor = await currentActor();
  const db = await getDb();
  const decision = await accessRecord(db, actor?.accountId ?? null, "document", id);
  if (!decision.ok) return Response.json({ error: decision.error }, { status: decision.status });
  const version = await db.query<{ storage_key: string; content_type: string; title: string }>(
    `SELECT v.storage_key, v.content_type, d.title
     FROM document_versions v JOIN documents d ON d.id = v.document_id
     WHERE v.document_id = $1 AND v.storage_key IS NOT NULL
     ORDER BY v.version_no DESC LIMIT 1`,
    [id],
  );
  const file = version.rows[0];
  if (!file?.storage_key) return Response.json({ error: "That file is not available." }, { status: 404 });
  const bytes = await readObject(file.storage_key);
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": file.content_type || "application/octet-stream",
      "Content-Disposition": `attachment; filename="${file.title.replaceAll('"', "")}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
