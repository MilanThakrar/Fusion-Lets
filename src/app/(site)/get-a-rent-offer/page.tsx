import type { Metadata } from "next";
import { randomUUID } from "node:crypto";
import { EnquiryForm } from "@/components/enquiry-form";
import { Faq, Hero, questions } from "@/components/marketing";

export const metadata: Metadata = { title: "Request a rent offer" };

export default function Page() {
  return (
    <main id="main">
      <Hero
        eyebrow="Property enquiry"
        title="Get a rent offer."
        lede="Send us the essentials. We’ll assess the home and set out a guaranteed rent: a fixed sum every month, with no agent fees and no void deduction."
        photo={null}
      />
      <section className="section">
        <div className="wrap">
          <h2>Property details</h2>
          <p>A team member will review your enquiry. A rent figure follows assessment of the home.</p>
          <EnquiryForm
            requestId={randomUUID()}
            source="rent-offer"
            submitLabel="Request a rent offer"
            fields={[
              { name: "postcode", label: "Property postcode" },
              { name: "type", label: "Type", options: ["House", "Flat", "Bungalow", "Block"] },
              { name: "bedrooms", label: "Bedrooms", options: ["Studio", "1", "2", "3", "4", "5+"] },
              { name: "availability", label: "Availability", options: ["Now", "Within 30 days", "Later"] },
              { name: "name", label: "Your name" },
              { name: "email", label: "Email", type: "email" },
              { name: "phone", label: "Phone", type: "tel" },
              { name: "message", label: "Anything else?", type: "textarea", full: true },
            ]}
          />
        </div>
      </section>
      <Faq title="Before you enquire" items={[questions[0], questions[2]]} />
    </main>
  );
}
