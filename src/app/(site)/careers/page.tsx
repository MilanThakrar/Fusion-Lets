import type { Metadata } from "next";
import { randomUUID } from "node:crypto";
import { EnquiryForm } from "@/components/enquiry-form";
import { Hero } from "@/components/marketing";

export const metadata: Metadata = { title: "Careers & contractors" };

export default function Page() {
  return (
    <main id="main">
      <Hero
        eyebrow="Work with us"
        title="Help us look after London’s homes."
        lede="Register your interest in a property role or tell us about your trade and the areas you cover."
        photo="keys"
      />
      <section className="section">
        <div className="wrap">
          <h2>Register your interest</h2>
          <p>We welcome introductions from property managers, property associates and contractors.</p>
          <EnquiryForm
            requestId={randomUUID()}
            source="careers"
            submitLabel="Register interest"
            fields={[
              { name: "interest", label: "Interest", options: ["Property manager", "Property associate", "Contractor"] },
              { name: "name", label: "Your name" },
              { name: "email", label: "Email", type: "email" },
              { name: "message", label: "Experience and coverage?", type: "textarea", full: true },
            ]}
          />
        </div>
      </section>
    </main>
  );
}
