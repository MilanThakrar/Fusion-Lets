import { getDb } from "@/lib/db";
import { currentActor } from "@/lib/session";
import { accessRecord } from "@/lib/store";

export async function GET(_request: Request, context: { params: Promise<{ type: string; id: string }> }) {
  const { type, id } = await context.params;
  const actor = await currentActor();
  const decision = await accessRecord(await getDb(), actor?.accountId ?? null, type, id);
  if (!decision.ok) {
    return Response.json({ error: decision.error }, { status: decision.status, headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" } });
  }
  return Response.json({ ok: true }, { headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" } });
}
