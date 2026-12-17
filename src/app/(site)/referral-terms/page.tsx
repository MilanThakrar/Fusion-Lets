import type { Metadata } from "next";
import Link from "next/link";
import { Hero } from "@/components/marketing";
import { publicReferral } from "@/lib/referrals";

export const metadata: Metadata = { title: "Public referral terms" };

export default function Page() {
  return (
    <main id="main">
      <Hero
        eyebrow="Personal introductions"
        title="Refer a landlord."
        lede={publicReferral.summary}
        photo={null}
        actions={<Link className="btn" href="/letting-agents">Agent partnerships</Link>}
      />
      <section className="section">
        <div className="wrap">
          <h2>How to qualify</h2>
          <ul>
            {publicReferral.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <p>Payment label: {publicReferral.paymentLabel}.</p>
          <p>
            <a href="https://www.fusionlets.co.uk/tcsreferralgp">Read the published referral terms</a>
          </p>
        </div>
      </section>
    </main>
  );
}
