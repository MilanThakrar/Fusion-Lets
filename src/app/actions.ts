"use server";

import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { mfaPath } from "@/lib/authz";
import { absoluteUrl } from "@/lib/site";
import { getDb } from "@/lib/db";
import { currentActor } from "@/lib/session";
import { closeRepair, destinationFor, login, reportRepair, requestPasswordReset, saveEnquiry, verifyMfa } from "@/lib/store";
import { SESSION_COOKIE, endSession, sessionCookieOptions } from "@/lib/session";

export type FormState = { ok: boolean; message: string } | null;

export async function submitEnquiry(_prev: FormState, formData: FormData): Promise<FormState> {
  const extra: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (["requestId", "source", "name", "email", "phone", "message", "postcode", "team", "companyUrl"].includes(key)) continue;
    if (typeof value === "string") extra[key] = value;
  }
  const db = await getDb();
  const result = await saveEnquiry(db, {
    requestId: String(formData.get("requestId") ?? ""),
    source: String(formData.get("source") ?? ""),
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    message: String(formData.get("message") ?? ""),
    postcode: String(formData.get("postcode") ?? ""),
    team: String(formData.get("team") ?? ""),
    companyUrl: String(formData.get("companyUrl") ?? ""),
    extra,
  });
  if (!result.ok) return { ok: false, message: result.error };
  return {
    ok: true,
    message: result.duplicate
      ? "This enquiry is already saved. Our team has the original."
      : "Saved. A member of the team will be in touch. This preview does not send email.",
  };
}

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const portal = String(formData.get("portal") ?? "landlord");
  const next = mfaPath(portal);
  if (!next) return { ok: false, message: "Those details were not recognised." };
  const db = await getDb();
  const result = await login(db, String(formData.get("email") ?? ""), String(formData.get("password") ?? ""));
  if (!result.ok) return { ok: false, message: result.error };
  if (result.mfaRequired) {
    if (!result.challengeId) return { ok: false, message: "Sign in again to get a new verification code." };
    const jar = await cookies();
    jar.set("fusion_mfa", result.challengeId, { ...sessionCookieOptions(), maxAge: 300 });
    redirect(absoluteUrl(next));
  }
  if (!result.token || !result.accountId) return { ok: false, message: "Those details were not recognised." };
  const jar = await cookies();
  jar.set(SESSION_COOKIE, result.token, sessionCookieOptions());
  redirect(absoluteUrl(await destinationFor(db, result.accountId)));
}

export async function confirmMfa(_prev: FormState, formData: FormData): Promise<FormState> {
  const jar = await cookies();
  const challengeId = jar.get("fusion_mfa")?.value;
  if (!challengeId) return { ok: false, message: "Sign in again to get a new verification code." };
  const db = await getDb();
  const result = await verifyMfa(db, challengeId, String(formData.get("code") ?? ""));
  if (!result.ok) return { ok: false, message: result.error };
  jar.set(SESSION_COOKIE, result.token, sessionCookieOptions());
  jar.delete("fusion_mfa");
  redirect(absoluteUrl(await destinationFor(db, result.accountId)));
}

export async function sendRepair(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await currentActor();
  if (!actor) return { ok: false, message: "Sign in required." };
  const file = formData.get("photo");
  const bytes = file instanceof File && file.size ? new Uint8Array(await file.arrayBuffer()) : undefined;
  const db = await getDb();
  const result = await reportRepair(db, actor.accountId, {
    room: String(formData.get("room") ?? ""),
    issue: String(formData.get("issue") ?? ""),
    details: String(formData.get("details") ?? ""),
    access: String(formData.get("access") ?? ""),
    bytes,
  });
  if (!result.ok) return { ok: false, message: result.error };
  return { ok: true, message: `Saved as ${result.reference}.` };
}

export async function closeRepairForm(formData: FormData) {
  const actor = await currentActor();
  if (!actor) redirect(absoluteUrl("/admin"));
  const repairId = String(formData.get("repairId") ?? "");
  await closeRepair(await getDb(), actor.accountId, repairId, String(formData.get("note") ?? "Closed."));
  redirect(absoluteUrl(`/admin/repairs/${repairId}`));
}

export async function requestReset(_prev: FormState, formData: FormData): Promise<FormState> {
  await requestPasswordReset(await getDb(), String(formData.get("email") ?? ""));
  return {
    ok: true,
    message: "If that work account exists, a single-use reset is in the staging inbox. No email was sent.",
  };
}

export async function signOut(formData?: FormData) {
  void formData;
  await endSession();
  redirect(absoluteUrl("/"));
}

export async function newRequestId() {
  return randomUUID();
}
