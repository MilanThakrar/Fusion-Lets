import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Brand } from "@/components/brand";
import { LoginForm } from "@/components/login-form";
import { getDb } from "@/lib/db";
import { currentActor } from "@/lib/session";
import { absoluteUrl } from "@/lib/site";
import { destinationFor } from "@/lib/store";

export const metadata: Metadata = { title: "Occupier sign in", robots: { index: false, follow: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ mfa?: string }> }) {
  const actor = await currentActor();
  if (actor) redirect(absoluteUrl(await destinationFor(await getDb(), actor.accountId)));
  const params = await searchParams;
  return (
    <main className="login" id="main">
      <div className="loginbox">
        <Brand />
        <p className="eyebrow">Occupier portal</p>
        <h1>Occupier sign in</h1>
        <p>Check your documents and follow up on repairs.</p>
        <LoginForm portal="occupier" mfa={params.mfa === "1"} />
        <p>
          <Link href="/resident-support">Resident support</Link> · <Link href="/">Back to Fusion Lets</Link>
        </p>
      </div>
      <div className="photo keys" role="img" aria-label="Property keys" />
    </main>
  );
}
