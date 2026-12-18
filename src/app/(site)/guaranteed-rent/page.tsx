import type { Metadata } from "next";
import Link from "next/link";
import { KeepComparison } from "@/components/keep-comparison";
import { Band, Faq, Hero, Steps, WhyLandlords, process, questions } from "@/components/marketing";

export const metadata: Metadata = { title: "Guaranteed rent" };

export default function Page() {
  return (
    <main id="main">
      <Hero
        eyebrow="For property owners"
        title="Guaranteed rent. Occupied or not."
        lede="You let the property to Fusion Lets for one to seven years. We pay a fixed sum every month, with no agent fees and no void deduction, and our team looks after the home."
        photo="living"
        actions={
          <>
            <Link className="btn" href="/get-a-rent-offer">Get a rent offer</Link>
            <Link className="btn ghost" href="/property-requirements">Property requirements</Link>
          </>
        }
      />
      <Steps title="From first viewing to handback" items={process} />
      <WhyLandlords />
      <KeepComparison />
      <Faq title="The guaranteed rent agreement" items={questions.slice(0, 4)} />
      <Band title="What could your property earn?" copy="Start with the postcode and number of bedrooms." href="/get-a-rent-offer" label="Get a rent offer" />
    </main>
  );
}
