import type { Metadata } from "next";
import Link from "next/link";
import { AreaPicker } from "@/components/area-picker";
import { Hero } from "@/components/marketing";

export const metadata: Metadata = { title: "Areas we cover" };

export default function Page() {
  return (
    <main id="main">
      <Hero
        eyebrow="Greater London and surrounding areas"
        title="Where we’re looking for homes."
        lede="Select a priority area or send us your postcode. We’ll check your property against current housing needs."
        actions={<Link className="btn" href="/get-a-rent-offer">Get a rent offer</Link>}
      />
      <section className="section">
        <div className="wrap">
          <h2>Priority locations</h2>
          <AreaPicker />
        </div>
      </section>
      <section className="band">
        <div className="wrap band-inner">
          <div>
            <h2>Outside these areas?</h2>
            <p>We can check other London and nearby locations individually.</p>
          </div>
          <Link className="btn" href="/contact">Contact us</Link>
        </div>
      </section>
    </main>
  );
}
