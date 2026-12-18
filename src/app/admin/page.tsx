import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Brand } from "@/components/brand";
import { LoginForm } from "@/components/login-form";
import { ResetForm } from "@/components/reset-form";
import { getDb } from "@/lib/db";
import { currentActor } from "@/lib/session";
import { absoluteUrl } from "@/lib/site";
import { destinationFor } from "@/lib/store";

export const metadata: Metadata = { title: "Staff sign in", robots: { index: false, follow: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ mfa?: string }> }) {
  const actor = await currentActor();
  if (actor) redirect(absoluteUrl(await destinationFor(await getDb(), actor.accountId)));
  const params = await searchParams;
  return (
    <main className="login" id="main">
      <div className="loginbox">
        <Brand href="/" />
        <p className="eyebrow">Private staff access</p>
        <h1>Staff sign in</h1>
        <p>Use your work account and complete verification to open your team workspace.</p>
        <LoginForm portal="staff" mfa={params.mfa === "1"} />
        {params.mfa === "1" ? null : <ResetForm />}
        <p>Authorised staff only. Resets stay in the staging inbox.</p>
      </div>
      <div className="photo block" role="img" aria-label="Apartment building" />
    </main>
  );
}
