import type { Metadata } from "next";
import { randomUUID } from "node:crypto";
import Link from "next/link";
import { EnquiryForm } from "@/components/enquiry-form";
import { Hero } from "@/components/marketing";
import { agentReferral } from "@/lib/referrals";

export const metadata: Metadata = { title: "For agents and deal sourcers" };

const reasons: { title: string; copy: string; lead?: boolean }[] = [
  { title: "Quick and easy deals", copy: "Holding deposits for immediate commitment." },
  { title: "Earn more", copy: "Charge your landlord fees and benefit from contract renewals." },
  { title: "No hassle", copy: "No referencing costs, no extra viewings, no Section 21 issues." },
  { title: "We will be your tenant", copy: "Guaranteed rent for your landlord, with none of the hassle.", lead: true },
  { title: "Legal and financial protection", copy: "No AST: a business-to-business let, outside the Renters’ Rights Act." },
  { title: "Scalable deals", copy: "Several properties at once." },
];

const stays = [
  "We never approach your landlords. The relationship stays with you.",
  "We fully manage the property day to day, with our in-house maintenance team.",
  "Any extensive works go through you, so you keep contact with the landlord.",
  "You keep charging your landlord fees, and earn again on every renewal.",
];

const ticks = [
  "Your landlords stay yours",
  "You keep all of your fees",
  "Earn again on every renewal",
  "Major works go through you",
  "Fast deals with holding deposits",
  "No referencing or extra viewings",
];

function Tick() {
  return (
    <span className="tick" aria-hidden="true">
      <svg viewBox="0 0 16 16" width="16" height="16">
        <path d="M3 8.2 6.2 11.5 13 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

export default function Page() {
  return (
    <main id="main">
      <Hero
        eyebrow="Agents and deal sourcers"
        title="Introduce a property to Fusion."
        lede={agentReferral.summary}
        photo="keys"
        actions={<Link className="btn" href="/property-requirements">See our property brief</Link>}
      />
      <section className="section">
        <div className="wrap">
          <h2>How introductions work</h2>
          <div className="steps">
            {agentReferral.points.map((point, index) => (
              <div className="step" key={point}>
                <span>Step {index + 1}</span>
                <h3>{point}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <p className="eyebrow">Why agents work with us</p>
          <h2>Turn hard-to-let stock into long-term income</h2>
          <p>Long-term contracts for your hardest-to-let stock, with renewals that keep paying you.</p>
          <div className="why cols-3">
            {reasons.map((item) => (
              <article key={item.title} className={item.lead ? "lead" : undefined}>
                <Tick />
                <h3>{item.title}</h3>
                <p>{item.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap stay">
          <div>
            <p className="eyebrow">How we work with you</p>
            <h2>Your landlord stays yours</h2>
            <hr className="rule" />
            <p>
              You keep the landlord relationship and the fee you would otherwise earn. Fusion Lets handles the compliance, paperwork, chasing and day-to-day management, and you are paid the fee agreed in writing.
            </p>
          </div>
          <div className="stay-list">
            {stays.map((line, index) => (
              <article key={line} className={index === 0 ? "lead" : undefined}>
                <span className="num">{index + 1}</span>
                <p>{line}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="bonus">
            <p className="eyebrow">Partner bonus</p>
            <p className="sum">£100</p>
            <p>on the first property placed with us.</p>
          </div>
        </div>
      </section>
      <section className="section" id="stock">
        <div className="wrap">
          <h2>Send us your stock</h2>
          <p>
            For letting agents and deal sourcers. Use your own contact details. We will not approach the landlord. The fee is agreed in writing before a viewing, and this is separate from the personal introduction scheme.
          </p>
          <EnquiryForm
            requestId={randomUUID()}
            source="agent-referral"
            submitLabel="Send us your stock"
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
      <section className="partner">
        <div className="wrap partner-grid">
          <div>
            <p className="eyebrow">A partner, not a competitor · for estate and letting agents</p>
            <h2>Fusion Lets will be your tenant.</h2>
            <p>We can take on 1 property or 10, and you still earn all of your fees.</p>
            <ul className="ticks">
              {ticks.map((item) => (
                <li key={item}>
                  <Tick />
                  {item}
                </li>
              ))}
            </ul>
            <div className="actions">
              <a className="btn" href="https://wa.me/447427891024">
                WhatsApp 07427 891024
              </a>
              <a className="btn ghost" href="#stock">
                Send us your stock
              </a>
            </div>
            <p className="partner-meta">
              Office <a href="tel:02038794293">020 3879 4293</a>
              {" · "}
              <a href="mailto:Marketing@Fusionlets.co.uk">Marketing@Fusionlets.co.uk</a>
            </p>
          </div>
          <div className="partner-card">
            <p className="eyebrow">Partner bonus</p>
            <p className="sum">£100</p>
            <p>on the first property placed with us.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
