import type { Metadata } from "next";
import Link from "next/link";
import { Band, Hero } from "@/components/marketing";

export const metadata: Metadata = { title: "Case studies & reviews" };

export default function Page() {
  return (
    <main id="main">
      <Hero
        eyebrow="Landlord experiences"
        title="What it’s like to work with Fusion."
        lede="From the first conversation to ongoing management, landlords describe their experience in their own words."
        photo="living"
        actions={<Link className="btn" href="/get-a-rent-offer">Get a rent offer</Link>}
      />
      <section className="section">
        <div className="wrap">
          <h2>Landlords on working with Fusion</h2>
          <blockquote className="quote">
            “Sophie and Lauren have consistently put my mind at ease.”
            <cite>Zubar Khan · Landlord review published by Fusion Lets</cite>
          </blockquote>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <h2>A landlord’s first viewing</h2>
          <blockquote className="quote">
            “The process has been very straightforward, quick and stressless.”
            <cite>Mary Varatharajah · Review published by Fusion Lets</cite>
          </blockquote>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <h2>Property spotlight</h2>
          <p>Illustrative example · Three-bedroom house in Harrow</p>
          <p>
            A landlord wants a fixed income with no void. The team checks availability, inspects the home and sets out any work needed before rent starts. The landlord can then compare the written offer with what a high-street agent would leave them.
          </p>
          <Link href="/guaranteed-rent">Compare annual income</Link>
        </div>
      </section>
      <Band title="What could your property earn?" copy="Start with the postcode and number of bedrooms." href="/get-a-rent-offer" label="Get a rent offer" />
    </main>
  );
}
