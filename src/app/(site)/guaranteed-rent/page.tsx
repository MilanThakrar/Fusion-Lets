import type { Metadata } from "next";
import Link from "next/link";
import { IncomeCalculator } from "@/components/income-calculator";
import { Band, Faq, Hero, Steps, process, questions } from "@/components/marketing";

export const metadata: Metadata = { title: "Guaranteed rent" };

export default function Page() {
  return (
    <main id="main">
      <Hero
        eyebrow="For landlords"
        title="One tenant. One agreed rent."
        lede="You lease your property to Fusion Lets for an agreed term of up to five years. We pay your rent and manage the home, including between placements."
        photo="living"
        actions={
          <>
            <Link className="btn" href="/get-a-rent-offer">Get a rent offer</Link>
            <Link className="btn ghost" href="/property-requirements">Property requirements</Link>
          </>
        }
      />
      <Steps title="From first viewing to handback" items={process} />
      <section className="section">
        <div className="wrap">
          <h2>Compare annual rental income</h2>
          <p>Enter your own figures. Both totals are before tax, finance and other costs you have not entered.</p>
          <IncomeCalculator />
        </div>
      </section>
      <Faq title="The company let agreement" items={questions.slice(0, 4)} />
      <Band title="What could your property earn?" copy="Start with the postcode and number of bedrooms." href="/get-a-rent-offer" label="Get a rent offer" />
    </main>
  );
}
