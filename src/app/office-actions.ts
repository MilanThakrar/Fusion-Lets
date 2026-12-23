"use server";

import { redirect } from "next/navigation";
import { currentActor } from "@/lib/session";
import { absoluteUrl } from "@/lib/site";
import {
  captureBookingForm,
  confirmMoveIn,
  confirmMoveOut,
  generateAvailabilityList,
  logCommunication,
  logComplaint,
  makeAvailable,
  recordMeter,
  reserveProperty,
  signOffVoid,
} from "@/lib/office";

async function staff() {
  const actor = await currentActor();
  if (!actor) redirect(absoluteUrl("/admin"));
  return actor;
}

export async function makeAvailableAction(formData: FormData) {
  const actor = await staff();
  await makeAvailable(actor, String(formData.get("propertyId") ?? ""));
  redirect(absoluteUrl("/admin/availability"));
}

export async function reserveAction(formData: FormData) {
  const actor = await staff();
  await reserveProperty(actor, String(formData.get("propertyId") ?? ""), String(formData.get("councilId") ?? ""));
  redirect(absoluteUrl("/admin/availability"));
}

export async function generateListAction(formData: FormData) {
  const actor = await staff();
  await generateAvailabilityList(actor, String(formData.get("borough") ?? ""));
  redirect(absoluteUrl("/admin/availability"));
}

export async function captureFormAction(formData: FormData) {
  const actor = await staff();
  await captureBookingForm(actor, {
    propertyId: String(formData.get("propertyId") ?? ""),
    councilId: String(formData.get("councilId") ?? ""),
    leadName: String(formData.get("leadName") ?? ""),
    leadDob: String(formData.get("leadDob") ?? ""),
    memberName: String(formData.get("memberName") ?? ""),
    memberDob: String(formData.get("memberDob") ?? ""),
  });
  redirect(absoluteUrl("/admin/booking-forms"));
}

export async function moveInAction(formData: FormData) {
  const actor = await staff();
  const propertyId = String(formData.get("propertyId") ?? "");
  await confirmMoveIn(actor, propertyId);
  redirect(absoluteUrl(`/admin/properties/${propertyId}`));
}

export async function moveOutAction(formData: FormData) {
  const actor = await staff();
  const propertyId = String(formData.get("propertyId") ?? "");
  const route = String(formData.get("route") ?? "void") === "handback" ? "handback" : "void";
  await confirmMoveOut(actor, propertyId, route);
  redirect(absoluteUrl(route === "handback" ? "/admin/handbacks" : "/admin/voids"));
}

export async function signOffVoidAction(formData: FormData) {
  const actor = await staff();
  await signOffVoid(actor, String(formData.get("voidId") ?? ""));
  redirect(absoluteUrl("/admin/voids"));
}

export async function meterAction(formData: FormData) {
  const actor = await staff();
  await recordMeter(actor, String(formData.get("propertyId") ?? ""), String(formData.get("kind") ?? ""), String(formData.get("value") ?? ""));
  redirect(absoluteUrl("/admin/utilities"));
}

export async function complaintAction(formData: FormData) {
  const actor = await staff();
  await logComplaint(
    actor,
    String(formData.get("partyId") ?? ""),
    String(formData.get("propertyId") ?? ""),
    String(formData.get("summary") ?? ""),
  );
  redirect(absoluteUrl("/admin/complaints"));
}

export async function communicationAction(formData: FormData) {
  const actor = await staff();
  const propertyId = String(formData.get("propertyId") ?? "");
  await logCommunication(actor, propertyId, String(formData.get("body") ?? ""));
  redirect(absoluteUrl(`/admin/properties/${propertyId}`));
}
