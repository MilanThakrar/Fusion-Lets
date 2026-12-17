import Link from "next/link";
import { Band, Cards, Hero, Stats, Steps, process } from "@/components/marketing";

export default function HomePage() {
  return (
    <main id="main">
      <Hero
        variant="home"
        eyebrow="Guaranteed rent across London"
        title="Your rent, paid. Your property, managed."
        lede="Fusion Lets becomes your tenant. We pay you directly each month and look after your property from check-in to handback."
        actions={
          <>
            <Link className="btn" href="/get-a-rent-offer">
              Get a rent offer
            </Link>
            <Link className="btn ghost" href="/guaranteed-rent">
              How it works
            </Link>
          </>
        }
      />
      <Stats items={[["500+", "Properties rented"], ["Up to 5 years", "Company let agreements"], ["27", "Local authority partners"]]} />
      <Steps title="From first viewing to handback" items={process} />
      <section className="section">
        <div className="wrap split">
          <div className="photo living" role="img" aria-label="Bright family living room" />
          <div>
            <h2>How we look after your home</h2>
            <h3>A record from day one</h3>
            <p>
              We start with an inventory, inspect the property during the let and coordinate day-to-day repairs. At handback, we check its condition against that first record.
            </p>
            <Link href="/property-management">See who handles each repair</Link>
          </div>
        </div>
      </section>
      <Cards
        title="Who we work with"
        items={[
          { title: "Landlords", copy: "See the homes we need, including family houses and ground-floor flats.", href: "/property-requirements", label: "Property requirements" },
          { title: "Letting agents", copy: "Introduce a landlord or discuss several properties with our team.", href: "/letting-agents", label: "Work with us" },
          { title: "Housing teams", copy: "Discuss a household’s accommodation needs with our partnership lead.", href: "/local-authorities", label: "Local authority enquiries" },
        ]}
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
      <Band title="What could your property earn?" copy="Start with the postcode and number of bedrooms." href="/get-a-rent-offer" label="Get a rent offer" />
    </main>
  );
}
