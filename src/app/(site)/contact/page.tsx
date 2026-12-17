import type { Metadata } from "next";
import { randomUUID } from "node:crypto";
import { EnquiryForm } from "@/components/enquiry-form";
import { Cards, Hero } from "@/components/marketing";

export const metadata: Metadata = { title: "Contact Fusion Lets" };

export default function Page() {
  return (
    <main id="main">
      <Hero
        eyebrow="Luton and Heathrow"
        title="Talk to the right team."
        lede="Call us about a new property, an existing agreement or support with your home."
        photo={null}
      />
      <Cards
        title="Contact details"
        items={[
          { title: "New properties", copy: "020 3879 4293", href: "tel:02038794293", label: "Call sales" },
          { title: "Property management", copy: "01582 433 769", href: "tel:01582433769", label: "Call management" },
          { title: "General enquiries", copy: "info@fusionlets.co.uk", href: "mailto:info@fusionlets.co.uk", label: "Email Fusion Lets" },
        ]}
      />
      <section className="section">
        <div className="wrap">
          <h2>Send an enquiry</h2>
          <p>Our teams work from Luton, LU2 8DL and Heathrow, UB7 0EB.</p>
          <EnquiryForm
            requestId={randomUUID()}
            source="contact"
            submitLabel="Send enquiry"
            fields={[
              { name: "team", label: "Team", options: ["Landlord enquiries", "Property management", "Letting agents", "Local authorities", "Acquisitions"] },
              { name: "name", label: "Your name" },
              { name: "email", label: "Email", type: "email" },
              { name: "message", label: "How can we help?", type: "textarea", full: true },
            ]}
          />
        </div>
      </section>
    </main>
  );
}
