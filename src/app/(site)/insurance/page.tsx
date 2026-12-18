import type { Metadata } from "next";
import { randomUUID } from "node:crypto";
import { EnquiryForm } from "@/components/enquiry-form";
import { Cards, Hero } from "@/components/marketing";

export const metadata: Metadata = { title: "Insurance and decant accommodation" };

export default function Page() {
  return (
    <main id="main">
      <Hero
        eyebrow="Insurance companies"
        title="A home while theirs cannot be lived in."
        lede="Fusion Lets houses people for the period a home is uninhabitable, on a guaranteed basis. An insurer, a loss adjuster, or another representative can refer the household."
        photo="living"
        actions={
          <>
            <a className="btn" href="#refer">Refer a household</a>
            <a className="btn ghost" href="tel:02038794293">Call 020 3879 4293</a>
          </>
        }
      />
      <Cards
        title="Who this is for"
        items={[
          { title: "Insurers", copy: "When a policyholder cannot stay at home after an insured event, and alternative accommodation has to be arranged." },
          { title: "Loss adjusters and claims handlers", copy: "When you are instructed to place the household and want one company to provide the property." },
          { title: "Other representatives", copy: "When a broker, managing agent or contractor has been asked to refer the household on the insurer’s behalf." },
        ]}
      />
      <section className="section">
        <div className="wrap">
          <h2>What is guaranteed</h2>
          <p>
            Once a home is agreed, Fusion Lets provides it for the period the household cannot return. The property is self-contained, in London or the surrounding area, and ready to cook, wash and sleep in. The household does not have to search for it, and the stay does not depend on them arranging a private let.
          </p>
          <p>
            We answer a referral on the same working day. We say whether a suitable home is free, where it is, and the earliest it can be occupied. If nothing fits, we say so rather than hold the instruction. If the works run on, the stay can be extended by agreement.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <h2>What you do not have to manage</h2>
          <p>
            Fusion Lets takes the property work: finding the home, the inventory, day-to-day repairs, and the safety certificates. You do not have to ring round agents, arrange viewings, or chase the household about the let.
          </p>
          <p>
            The claim stays with you. We do not assess the loss, read the policy, or advise on what the cover pays. Tell us who to invoice and the instruction reference, and we keep the placement to that brief.
          </p>
        </div>
      </section>
      <Cards
        title="When a decant is needed"
        items={[
          { title: "Fire, flood and escape of water", copy: "The home is unsafe or too damaged to live in while it is dried out, stripped out or rebuilt." },
          { title: "Storm and structural damage", copy: "A collapse, a failed service, or other works mean the household has to move until the home is habitable again." },
          { title: "A planned decant", copy: "The move is known in advance. We agree the area, the size of the household, and how long the works are expected to take." },
        ]}
      />
      <section className="section" id="refer">
        <div className="wrap">
          <h2>Refer a household</h2>
          <p>
            Send the area, how many people need a bed, any step-free access, how long the home is expected to be uninhabitable, and the claim or instruction reference. Keep names of children, medical records and full case files in your own channel. This form is stored for the team. It does not send an email by itself.
          </p>
          <p>
            Or call <a href="tel:02038794293">020 3879 4293</a> or email <a href="mailto:info@fusionlets.co.uk">info@fusionlets.co.uk</a>.
          </p>
          <EnquiryForm
            requestId={randomUUID()}
            source="insurance"
            submitLabel="Send the referral"
            fields={[
              { name: "organisation", label: "Insurer or representative" },
              { name: "name", label: "Your name" },
              { name: "email", label: "Work email", type: "email" },
              { name: "phone", label: "Phone" },
              { name: "postcode", label: "Area or postcode" },
              { name: "bedrooms", label: "Bedrooms needed", options: ["1", "2", "3", "4", "5+"] },
              { name: "duration", label: "Expected length of stay" },
              { name: "reference", label: "Claim or instruction reference" },
              { name: "message", label: "Access needs or other placement notes?", type: "textarea", full: true },
            ]}
          />
        </div>
      </section>
    </main>
  );
}
