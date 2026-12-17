export type Role =
  | "landlord"
  | "occupier"
  | "property_manager"
  | "compliance"
  | "billing"
  | "finance_approver"
  | "management"
  | "administrator";

export type Grant = {
  role: Role;
  scopeType: string;
  scopeId: string | null;
  team: string | null;
  revoked: boolean;
};

export type Actor = {
  accountId: string;
  partyId: string | null;
  status: "active" | "invited" | "disabled";
  grants: Grant[];
};

export type Decision = { ok: true } | { ok: false; status: 401 | 403; error: string };

const deny = (error = "You do not have access to that record."): Decision => ({ ok: false, status: 403, error });

function live(actor: Actor): Grant[] {
  if (actor.status !== "active") return [];
  return actor.grants.filter((grant) => !grant.revoked);
}

function has(actor: Actor, role: Role, scopeId?: string): boolean {
  return live(actor).some(
    (grant) => grant.role === role && (scopeId === undefined || grant.scopeId === scopeId),
  );
}

export function homeFor(actor: Actor): string {
  if (has(actor, "administrator")) return "/admin/overview";
  if (has(actor, "property_manager")) return "/admin/work";
  if (has(actor, "compliance")) return "/admin/compliance";
  if (has(actor, "billing") || has(actor, "finance_approver")) return "/admin/billing";
  if (has(actor, "management")) return "/admin/reports";
  if (has(actor, "landlord")) return "/landlord";
  if (has(actor, "occupier")) return "/occupier";
  return "/";
}

const mfaPaths = {
  staff: "/admin?mfa=1",
  landlord: "/landlord/login?mfa=1",
  occupier: "/occupier/login?mfa=1",
} as const;

/** Only the three sign-in forms may choose where the verification step continues. */
export function mfaPath(portal: string): string | null {
  if (portal === "staff" || portal === "landlord" || portal === "occupier") return mfaPaths[portal];
  return null;
}

export function canReadProperty(
  actor: Actor,
  property: { id: string; ownerPartyIds: string[] },
): Decision {
  if (actor.status !== "active") return deny("This account cannot be used.");
  if (has(actor, "administrator") || has(actor, "management") || has(actor, "billing") || has(actor, "finance_approver")) {
    return { ok: true };
  }
  if (has(actor, "property_manager", property.id) || has(actor, "compliance", property.id)) return { ok: true };
  if (has(actor, "landlord") && actor.partyId && property.ownerPartyIds.includes(actor.partyId)) return { ok: true };
  return deny();
}

export function canReadOccupier(
  actor: Actor,
  occupier: { partyId: string; propertyId: string; current: boolean },
): Decision {
  if (actor.status !== "active") return deny("This account cannot be used.");
  if (has(actor, "billing") || has(actor, "finance_approver") || has(actor, "management") || has(actor, "landlord")) {
    return deny();
  }
  if (has(actor, "administrator") || has(actor, "property_manager", occupier.propertyId)) return { ok: true };
  if (has(actor, "occupier") && actor.partyId === occupier.partyId && occupier.current) return { ok: true };
  return deny();
}

export function canReadDocument(
  actor: Actor,
  document: {
    audience: "owner" | "resident" | "staff" | "council";
    propertyId: string | null;
    grantedPartyIds: string[];
    grantOpen: boolean;
  },
): Decision {
  if (actor.status !== "active") return deny("This account cannot be used.");
  if (document.audience === "staff" || document.audience === "council") {
    if (has(actor, "landlord") || has(actor, "occupier") || has(actor, "management") || has(actor, "billing")) {
      return deny();
    }
    if (has(actor, "administrator")) return { ok: true };
    if (document.propertyId && (has(actor, "property_manager", document.propertyId) || has(actor, "compliance", document.propertyId))) {
      return { ok: true };
    }
    return deny();
  }
  if (document.audience === "owner") {
    if (has(actor, "administrator")) return { ok: true };
    if (document.propertyId && has(actor, "property_manager", document.propertyId)) return { ok: true };
    if (
      has(actor, "landlord") &&
      actor.partyId &&
      document.grantOpen &&
      document.grantedPartyIds.includes(actor.partyId)
    ) {
      return { ok: true };
    }
    return deny();
  }
  if (has(actor, "administrator")) return { ok: true };
  if (document.propertyId && has(actor, "property_manager", document.propertyId)) return { ok: true };
  if (
    has(actor, "occupier") &&
    actor.partyId &&
    document.grantOpen &&
    document.grantedPartyIds.includes(actor.partyId)
  ) {
    return { ok: true };
  }
  return deny();
}

export function canReadHouseholdNote(actor: Actor, propertyId: string): Decision {
  if (has(actor, "administrator") || has(actor, "property_manager", propertyId)) return { ok: true };
  return deny();
}

export function canApproveFinance(actor: Actor, makerAccountId: string): Decision {
  if (!has(actor, "finance_approver")) return deny("Finance approval is a separate assignment.");
  if (actor.accountId === makerAccountId) return deny("You cannot approve a change you made.");
  return { ok: true };
}

export function canAssignRole(actor: Actor): Decision {
  if (has(actor, "administrator")) return { ok: true };
  return deny("Staff roles cannot be self-assigned.");
}

export function canExport(actor: Actor): Decision {
  if (has(actor, "administrator") || has(actor, "billing") || has(actor, "management")) return { ok: true };
  return deny();
}

export function canReadReport(actor: Actor): Decision {
  if (has(actor, "administrator") || has(actor, "management") || has(actor, "billing") || has(actor, "finance_approver")) {
    return { ok: true };
  }
  return deny();
}
