import "server-only";
import { cookies } from "next/headers";
import type { Actor } from "./authz";
import { getDb } from "./db";
import { loadActor, logout as revokeSession, readSession } from "./store";

export const SESSION_COOKIE = "fusion_session";

export async function currentActor(): Promise<Actor | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const db = await getDb();
  const accountId = await readSession(db, token);
  if (!accountId) return null;
  const actor = await loadActor(db, accountId);
  if (!actor || actor.status !== "active") return null;
  return actor;
}

export async function endSession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  const db = await getDb();
  await revokeSession(db, token);
  jar.delete(SESSION_COOKIE);
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  };
}
