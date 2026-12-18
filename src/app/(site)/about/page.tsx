import type { Metadata } from "next";
import Link from "next/link";
import { Cards, Hero, Stats } from "@/components/marketing";

export const metadata: Metadata = { title: "Meet the team" };

const people: { name: string; role: string; copy?: string }[] = [
  { name: "Sam Wilson", role: "Director" },
  { name: "Shahram Jocarr", role: "Finance Director" },
  { name: "Nichola Brooke-Hughes", role: "Operations Manager" },
  {
    name: "Lauren",
    role: "Head of Property Management",
    copy: "Keeping every home safe, compliant and in great shape. Lauren leads the team that looks after our whole portfolio, from move-in to hand-back. She makes sure repairs are done fast, inspections happen on time and every property meets the latest safety and legal standards. For our landlords, that means peace of mind and a home returned in the condition it was let.",
  },
  {
    name: "Laura Zaluska",
    role: "Head of Local Authority Partnerships",
    copy: "Connecting councils with quality homes, fast. Laura works hand in hand with council housing teams across London and the South East. She helps local authorities secure good-quality, well-managed accommodation for the households they need to place, and makes Fusion Lets a partner councils can rely on.",
  },
  { name: "Elise Lovatt", role: "Property Manager" },
  { name: "Ronald Davis", role: "Sales Manager" },
  { name: "Dominic Reece", role: "Marketing Manager" },
  {
    name: "Hamina Vadgama",
    role: "HR Manager",
    copy: "Looking after the people who look after our landlords. Hamina makes sure Fusion Lets is a great place to work. From hiring and onboarding to training and wellbeing, she builds the team behind our service and helps every colleague do their best as we grow.",
  },
  { name: "Aleksandra Ochman", role: "Assistant Accountant" },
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
                {person.copy ? <p>{person.copy}</p> : null}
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
