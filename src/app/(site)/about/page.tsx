import type { Metadata } from "next";
import Link from "next/link";
import { Cards, Hero, Stats } from "@/components/marketing";

export const metadata: Metadata = { title: "Meet the team" };

const people: { name: string; role: string; copy?: string }[] = [
  {
    name: "Sam Wilson",
    role: "Director",
    copy: "Sam sets the direction and keeps the whole business pointed at one thing: a decent home, and a landlord who is paid properly. His job title is the short one. The to-do list is not.",
  },
  {
    name: "Shahram Jocarr",
    role: "Finance Director",
    copy: "Shahram looks after the money, from the rent that goes out each month to the figures that have to add up. A number does not leave the building until it has had a word with him.",
  },
  {
    name: "Nichola Brooke-Hughes",
    role: "Operations Manager",
    copy: "Nichola keeps the day moving, so a viewing, a move-in and a repair do not all try to happen in the same hallway. If it needs doing today, it has usually already met her.",
  },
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
  {
    name: "Elise Lovatt",
    role: "Property Manager",
    copy: "Elise looks after the homes once someone is living there, from the first set of keys to the next inspection. She is the person who knows which door sticks, and who to call before it becomes a story.",
  },
  {
    name: "Ronald Davis",
    role: "Sales Manager",
    copy: "Ronald talks to landlords about a new let, and he can discuss a postcode the way other people discuss the weather. If you have a property to offer, he is the one who picks up.",
  },
  {
    name: "Dominic Reece",
    role: "Marketing Manager",
    copy: "Dominic tells the Fusion Lets story, and he minds that it sounds like the company people actually meet. He has strong views about a sentence that tries to do too much.",
  },
  {
    name: "Hamina Vadgama",
    role: "HR Manager",
    copy: "Looking after the people who look after our landlords. Hamina makes sure Fusion Lets is a great place to work. From hiring and onboarding to training and wellbeing, she builds the team behind our service and helps every colleague do their best as we grow.",
  },
  {
    name: "Aleksandra Ochman",
    role: "Assistant Accountant",
    copy: "Aleksandra keeps the books in order alongside Shahram, including the pennies that try to wander off. She is quietly good at making a month-end look calmer than it felt.",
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
          <div className="team-photos">
            <figure>
              <img src="/photos/team.jpg" alt="The Fusion Lets team" />
              <figcaption>The Fusion Lets team.</figcaption>
            </figure>
            <figure>
              <img src="/photos/croydon-mayor.jpg" alt="Meeting the Mayor of Croydon" />
              <figcaption>Meeting the Mayor of Croydon.</figcaption>
            </figure>
          </div>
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
