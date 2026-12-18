import type { Metadata } from "next";
import { randomUUID } from "node:crypto";
import { EnquiryForm } from "@/components/enquiry-form";
import { Cards, Hero } from "@/components/marketing";

export const metadata: Metadata = { title: "For local authorities" };

export default function Page() {
  return (
    <main id="main">
      <Hero
        eyebrow="Local authority partnerships"
        title="A home that fits the household."
        lede="We source and manage self-contained temporary accommodation across London and surrounding areas, including larger homes and level-access properties."
        photo="block"
        actions={<a className="btn" href="mailto:Laura@fusionlets.co.uk">Email Laura Zaluska</a>}
      />
      <Cards
        title="From enquiry to move-out"
        items={[
          { title: "Sourcing", copy: "Tell us the area, household size, accessibility requirements and timescale." },
          { title: "Property readiness", copy: "Discuss availability, property condition and the compliance records needed before placement." },
          { title: "Ongoing management", copy: "We coordinate repairs, keep in touch with residents and provide placement, cost and move-out information." },
        ]}
      />
      <section className="section">
        <div className="wrap">
          <h2>Speak to Laura Zaluska</h2>
          <p>
            Laura Zaluska is Head of Local Authority Partnerships. She has more than eight years in statutory homelessness services with Hertfordshire and London authorities, and she is the named contact for housing teams and for probation teams asking about prison-leave accommodation, including the Community Accommodation Service.
          </p>
          <p>
            Email <a href="mailto:Laura@fusionlets.co.uk">Laura@fusionlets.co.uk</a>, or send a general housing brief below. Keep names, medical information and case files in your agreed secure channel. This form is stored for the partnerships team. It does not send an email by itself.
          </p>
          <EnquiryForm
            requestId={randomUUID()}
            source="council"
            submitLabel="Contact the partnerships team"
            fields={[
              { name: "authority", label: "Local authority" },
              { name: "name", label: "Your name" },
              { name: "email", label: "Work email", type: "email" },
              { name: "area", label: "Area required" },
              { name: "message", label: "Accommodation requirements?", type: "textarea", full: true },
            ]}
          />
        </div>
      </section>
    </main>
  );
}
