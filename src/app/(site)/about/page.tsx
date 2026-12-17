import type { Metadata } from "next";
import Link from "next/link";
import { Cards, Hero, Stats } from "@/components/marketing";

export const metadata: Metadata = { title: "About Fusion Lets" };

export default function Page() {
  return (
    <main id="main">
      <Hero
        eyebrow="Our business"
        title="Property experience on both sides of the agreement."
        lede="Our founders built and managed their own residential portfolio before bringing that experience to other landlords."
        photo="keys"
        actions={<Link className="btn" href="/contact">Contact us</Link>}
      />
      <Stats items={[["500+", "Properties rented"], ["2", "Offices in Luton and Heathrow"], ["27", "Local authority partners"]]} />
      <Cards
        title="Meet the people behind the service"
        items={[
          { title: "Property team", copy: "Discuss a property, viewing or written rent offer.", href: "/get-a-rent-offer", label: "Get a rent offer" },
          { title: "Property management", copy: "For inspections, repairs and handovers throughout the agreement.", href: "/property-management", label: "How we manage homes" },
          { title: "Council partnerships", copy: "Laura Zaluska leads our work with housing teams.", href: "/local-authorities", label: "Speak to Laura" },
        ]}
      />
      <section className="band">
        <div className="wrap band-inner">
          <div>
            <h2>Join the team</h2>
            <p>Explore property roles and contractor opportunities.</p>
          </div>
          <Link className="btn" href="/careers">Work with us</Link>
        </div>
      </section>
    </main>
  );
}
