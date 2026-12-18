import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { Brand } from "@/components/brand";
import { absoluteUrl } from "@/lib/site";
import { destinationFor } from "@/lib/store";
import { currentActor } from "@/lib/session";
import { getDb } from "@/lib/db";

export const metadata: Metadata = { title: "Landlord sign in", robots: { index: false, follow: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ mfa?: string }> }) {
  const actor = await currentActor();
  if (actor) redirect(absoluteUrl(await destinationFor(await getDb(), actor.accountId)));
  const params = await searchParams;
  return (
    <main className="login" id="main">
      <div className="loginbox">
        <Brand />
        <p className="eyebrow">Landlord portal</p>
        <h1>Landlord sign in</h1>
        <p>View your properties, rent statements and documents.</p>
        <LoginForm portal="landlord" mfa={params.mfa === "1"} />
        <p>
          <Link href="/">Back to Fusion Lets</Link>
        </p>
      </div>
      <div className="photo living" role="img" aria-label="Bright living room" />
    </main>
  );
}
