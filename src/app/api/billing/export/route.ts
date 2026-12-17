import { canExport } from "@/lib/authz";
import { getDb } from "@/lib/db";
import { csvCell, formatPence } from "@/lib/money";
import { currentActor } from "@/lib/session";
import { decemberSnapshot } from "@/lib/store";

export async function GET() {
  const actor = await currentActor();
  if (!actor) return new Response("Sign in required.", { status: 401 });
  if (!canExport(actor).ok) return new Response("You do not have access to that record.", { status: 403 });
  const snapshot = await decemberSnapshot(await getDb());
  const lines = [
    ["metric", "value"].map(csvCell).join(","),
    ["occupancy_percent", snapshot.occupancyPercent].map(csvCell).join(","),
    ["payable", formatPence(snapshot.payablePence)].map(csvCell).join(","),
    ["forecast", formatPence(snapshot.forecastPence)].map(csvCell).join(","),
    ["spread", formatPence(snapshot.spreadPence)].map(csvCell).join(","),
    ["issued_debt", formatPence(snapshot.issuedDebtPence)].map(csvCell).join(","),
  ];
  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=december-2026.csv",
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
