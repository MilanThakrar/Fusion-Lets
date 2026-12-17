import type { Metadata } from "next";
import { randomUUID } from "node:crypto";
import Link from "next/link";
import { EnquiryForm } from "@/components/enquiry-form";
import { Hero } from "@/components/marketing";

export const metadata: Metadata = { title: "Complaints" };

export default function Page() {
  return (
    <main id="main">
      <Hero
        eyebrow="Customer care"
        title="Tell us what went wrong."
        lede="Give the team your contact details, a relevant reference and the outcome you’re looking for."
        photo={null}
      />
      <section className="section">
        <div className="wrap">
          <h2>How to raise a concern</h2>
          <p>Email info@fusionlets.co.uk or contact us by phone. Include the dates of events and any previous reference.</p>
          <p>Ask for the case reference when you contact us. If the initial response leaves something unresolved, ask for a review and explain which points remain outstanding.</p>
          <EnquiryForm
            requestId={randomUUID()}
            source="complaint"
            submitLabel="Send complaint"
            fields={[
              { name: "name", label: "Your name" },
              { name: "email", label: "Email", type: "email" },
              { name: "reference", label: "Property or case reference" },
              { name: "message", label: "What happened, and what outcome are you looking for?", type: "textarea", full: true },
            ]}
          />
          <p>
            <a href="https://www.fusionlets.co.uk/complaints">Current complaints procedure</a>
          </p>
          <Link href="/resident-support">Need help with a repair?</Link>
        </div>
      </section>
    </main>
  );
}
