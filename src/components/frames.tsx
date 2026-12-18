import { redirect } from "next/navigation";
import { PortalShell } from "@/components/portal-shell";
import { Denied } from "@/components/states";
import { getDb } from "@/lib/db";
import { isStaff, landlordGroups, occupierGroups, staffGroups } from "@/lib/portal-nav";
import { currentActor } from "@/lib/session";
import { absoluteUrl } from "@/lib/site";

async function nameOf(accountId: string): Promise<string> {
  const db = await getDb();
  const rows = await db.query<{ display_name: string }>(`SELECT display_name FROM accounts WHERE id = $1`, [accountId]);
  return rows.rows[0]?.display_name ?? "Account";
}

export async function LandlordFrame({ children }: { children: React.ReactNode }) {
  const actor = await currentActor();
  if (!actor) redirect(absoluteUrl("/landlord/login"));
  if (!actor.grants.some((grant) => !grant.revoked && grant.role === "landlord")) return <Denied />;
  return (
    <PortalShell home="/landlord" section="Landlord portal" name={await nameOf(actor.accountId)} groups={landlordGroups}>
      {children}
    </PortalShell>
  );
}

export async function OccupierFrame({ children }: { children: React.ReactNode }) {
  const actor = await currentActor();
  if (!actor) redirect(absoluteUrl("/occupier/login"));
  if (!actor.grants.some((grant) => !grant.revoked && grant.role === "occupier")) return <Denied />;
  return (
    <PortalShell home="/occupier" section="Occupier portal" name={await nameOf(actor.accountId)} groups={occupierGroups}>
      {children}
    </PortalShell>
  );
}

export async function StaffFrame({ children }: { children: React.ReactNode }) {
  const actor = await currentActor();
  if (!actor) redirect(absoluteUrl("/admin"));
  const roles = actor.grants.filter((grant) => !grant.revoked).map((grant) => grant.role);
  if (!isStaff(roles)) return <Denied />;
  return (
    <PortalShell home="/admin/overview" section="Staff portal" name={await nameOf(actor.accountId)} groups={staffGroups}>
      {children}
    </PortalShell>
  );
}
