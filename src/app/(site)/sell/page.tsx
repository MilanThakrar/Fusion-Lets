import type { Metadata } from "next";
import { randomUUID } from "node:crypto";
import Link from "next/link";
import { EnquiryForm } from "@/components/enquiry-form";
import { Hero } from "@/components/marketing";

export const metadata: Metadata = { title: "Sell your property" };

export default function Page() {
  return (
    <main id="main">
      <Hero
        eyebrow="Property acquisitions"
        title="Thinking of selling?"
        lede="Talk directly to our acquisitions team about a single home, a portfolio or a residential block."
        photo="block"
      />
      <section className="section">
        <div className="wrap split">
          <div>
            <h2>Discuss a sale</h2>
            <p>Include the location, current occupancy and any timescale you have in mind.</p>
          </div>
          <EnquiryForm
            requestId={randomUUID()}
            source="acquisition"
            submitLabel="Contact acquisitions"
            fields={[
              { name: "postcode", label: "Property postcode" },
              { name: "units", label: "Number of units" },
              { name: "name", label: "Your name" },
              { name: "email", label: "Email", type: "email" },
              { name: "message", label: "Sale details?", type: "textarea", full: true },
            ]}
          />
        </div>
      </section>
      <section className="band">
        <div className="wrap band-inner">
          <div>
            <h2>Still weighing up your options?</h2>
            <p>See what guaranteed rent pays you, occupied or not.</p>
          </div>
          <Link className="btn" href="/guaranteed-rent">Explore guaranteed rent</Link>
        </div>
      </section>
    </main>
  );
}
