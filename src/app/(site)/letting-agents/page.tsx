import type { Metadata } from "next";
import { randomUUID } from "node:crypto";
import Link from "next/link";
import { EnquiryForm } from "@/components/enquiry-form";
import { Hero, Steps } from "@/components/marketing";
import { agentReferral } from "@/lib/referrals";

export const metadata: Metadata = { title: "For letting agents" };

export default function Page() {
  return (
    <main id="main">
      <Hero
        eyebrow="Agent partnerships"
        title="Introduce a property to Fusion."
        lede={agentReferral.summary}
        photo="keys"
        actions={<Link className="btn" href="/property-requirements">See our property brief</Link>}
      />
      <Steps title="How introductions work" items={agentReferral.points.map((point) => [point.split(".")[0], point])} />
      <section className="section">
        <div className="wrap">
          <h2>Refer a property</h2>
          <p>Use your own contact details. We’ll agree next steps with you before approaching your client. The fee is agreed in writing. This is separate from the personal introduction scheme.</p>
          <EnquiryForm
            requestId={randomUUID()}
            source="agent-referral"
            submitLabel="Send agent enquiry"
            fields={[
              { name: "agency", label: "Agency" },
              { name: "name", label: "Your name" },
              { name: "email", label: "Email", type: "email" },
              { name: "postcode", label: "Property postcode" },
              { name: "rent", label: "Asking rent" },
              { name: "available", label: "Available from" },
              { name: "message", label: "Property notes?", type: "textarea", full: true },
            ]}
          />
        </div>
      </section>
    </main>
  );
}
