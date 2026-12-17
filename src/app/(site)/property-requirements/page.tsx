import type { Metadata } from "next";
import Link from "next/link";
import { Band, Cards, Hero } from "@/components/marketing";

export const metadata: Metadata = { title: "Property requirements" };

export default function Page() {
  return (
    <main id="main">
      <Hero
        eyebrow="Properties wanted"
        title="Could your property be a match?"
        lede="We’re looking for self-contained homes in and around London. Tell us when yours will be available, even if it’s still occupied."
        photo="block"
        actions={
          <>
            <Link className="btn" href="/get-a-rent-offer">Get a rent offer</Link>
            <Link className="btn ghost" href="/areas">Check your area</Link>
          </>
        }
      />
      <Cards
        title="Homes we’re interested in"
        items={[
          { title: "Houses and flats", copy: "One to four bedrooms, with particular interest in three-bedroom family homes." },
          { title: "Homes with easy access", copy: "Ground-floor flats, bungalows and level-access homes. Tell us about steps, lifts and door widths." },
          { title: "Portfolios and blocks", copy: "Share a unit schedule with postcodes, bedroom counts and expected availability." },
        ]}
      />
      <section className="section">
        <div className="wrap">
          <h2>Before a viewing</h2>
          <p>Have these details to hand where available.</p>
          <ul>
            <li>Postcode, room sizes, floor and access details</li>
            <li>Current photographs, condition and planned repairs</li>
            <li>Energy rating, relevant safety records and any licence details</li>
            <li>Earliest handover date and expected monthly rent</li>
          </ul>
        </div>
      </section>
      <Band title="What could your property earn?" copy="Start with the postcode and number of bedrooms." href="/get-a-rent-offer" label="Get a rent offer" />
    </main>
  );
}
