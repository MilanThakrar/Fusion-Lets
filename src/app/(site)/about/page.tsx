import type { Metadata } from "next";
import Link from "next/link";
import { Cards, Hero, Stats } from "@/components/marketing";

export const metadata: Metadata = { title: "About Fusion Lets" };

const people = [
  {
    name: "Laura Zaluska",
    role: "Head of Local Authority Partnerships",
    copy: "Laura is the person housing teams and probation teams speak to. She has more than eight years in statutory homelessness services with Hertfordshire and London authorities.",
    href: "mailto:Laura@fusionlets.co.uk",
    label: "Laura@fusionlets.co.uk",
  },
  {
    name: "Sophie",
    role: "Property management",
    copy: "Sophie leads property management with Lauren. She is a named contact for landlords on the condition of the home and the day-to-day let.",
    href: "/property-management",
    label: "How the home is managed",
  },
  {
    name: "Lauren",
    role: "Senior property manager",
    copy: "Lauren works with Sophie on inspections, repairs and handovers. Her experience covers estate agency, housing associations, houses in multiple occupation and private renting.",
    href: "/property-management",
    label: "Repairs and handback",
  },
];

export default function Page() {
  return (
    <main id="main">
      <Hero
        eyebrow="Our business"
        title="People who need a home, and owners who let us the property."
        lede="The founders built and managed their own residential portfolio before offering that management to other landlords. The work now is housing households, and paying the owner an agreed rent."
        photo="keys"
        actions={<Link className="btn" href="/contact">Contact us</Link>}
      />
      <Stats items={[["500+", "Properties rented"], ["2", "Offices in Luton and Heathrow"], ["27", "Local authority partners"]]} />
      <section className="section">
        <div className="wrap">
          <h2>Meet the team</h2>
          <div className="team">
            {people.map((person) => (
              <article key={person.name}>
                <h3>{person.name}</h3>
                <p className="role">{person.role}</p>
                <p>{person.copy}</p>
                <Link href={person.href}>{person.label}</Link>
              </article>
            ))}
          </div>
        </div>
      </section>
      <Cards
        title="Where to go next"
        items={[
          { title: "A rent offer", copy: "Discuss a property, a viewing or a written offer.", href: "/get-a-rent-offer", label: "Get a rent offer" },
          { title: "Property management", copy: "Inspections, repairs and handovers through the agreement.", href: "/property-management", label: "How we manage homes" },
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
