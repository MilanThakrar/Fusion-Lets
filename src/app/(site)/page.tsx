import Link from "next/link";
import { Band, Cards, Hero, Stats, Steps, process } from "@/components/marketing";
import { Photo } from "@/components/photo";
import { Boroughs, QualityMarks } from "@/components/trust";

const benefits = [
  "A term you choose, from one to seven years",
  "Fusion Lets is the tenant and pays the agreed rent",
  "An inventory at the start, and inspections while someone is living there",
  "Day-to-day management, with the owner still responsible for the structure",
  "A gap between placements does not stop the rent during the agreed term",
];

export default function HomePage() {
  return (
    <main id="main">
      <Hero
        variant="home"
        eyebrow="Homes across London"
        title="A home for someone. A reliable let for you."
        lede="Fusion Lets houses people who need a place to live now, and pays the property owner an agreed rent. The term is a choice, from one year to seven."
        photo="terrace"
        actions={
          <>
            <Link className="btn" href="/how-we-work">
              How we work
            </Link>
            <Link className="btn ghost" href="/get-a-rent-offer">
              Get a rent offer
            </Link>
          </>
        }
      />
      <Stats items={[["500+", "Properties rented"], ["1–7 years", "Choice of company let"], ["27", "Local authority partners"]]} />
      <Cards
        title="Who the homes are for"
        items={[
          { title: "Temporary accommodation", copy: "Self-contained homes for households a council needs to place while it meets a homelessness duty.", href: "/how-we-work#temporary-accommodation", label: "How placements work" },
          { title: "People moving for works", copy: "A decant home when someone must leave for repairs, or when an insurer needs a place for a household.", href: "/how-we-work#decant", label: "Decant and insurance" },
          { title: "People leaving prison", copy: "Accommodation for prison leavers, including the Ministry of Justice Community Accommodation Service.", href: "/how-we-work#cas", label: "Community Accommodation Service" },
        ]}
      />
      <section className="section">
        <div className="wrap split">
          <Photo name="living" />
          <div>
            <h2>What a let with Fusion covers</h2>
            <ul className="checklist">
              {benefits.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p>
              <Link href="/property-requirements">Homes we need, from one to four bedrooms</Link>
              {" · "}
              <Link href="/sell">Talk to us about a sale</Link>
            </p>
          </div>
        </div>
      </section>
      <Steps title="From a first call to someone moving in" items={process} />
      <section className="section">
        <div className="wrap">
          <h2>Councils we work with</h2>
          <p>Fusion Lets works with these London boroughs. Housing teams can speak to Laura Zaluska, Head of Local Authority Partnerships.</p>
          <Boroughs />
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <h2>Quality standards</h2>
          <p>
            We work to the Information Commissioner’s Office registration duties, Property Redress, mydeposits, the Deposit Protection Service and ISO 9001. Setting the Standard is the pan-London inspection scheme for temporary accommodation, run with the Commissioning Alliance.
          </p>
          <QualityMarks />
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <h2>What landlords have said</h2>
          <blockquote className="quote">
            “Sophie and Lauren have consistently put my mind at ease.”
            <cite>Zubar Khan · Landlord review published by Fusion Lets</cite>
          </blockquote>
          <blockquote className="quote">
            “The process has been very straightforward, quick and stressless.”
            <cite>Mary Varatharajah · Review published by Fusion Lets</cite>
          </blockquote>
        </div>
      </section>
      <Cards
        title="Who to speak to"
        items={[
          { title: "Property owners", copy: "Ask for a written rent offer, or sign in to manage a property you already let to us.", href: "/landlord/login", label: "Landlord login" },
          { title: "People living in a Fusion home", copy: "Report a repair, ask about keys, or sign in to follow a request.", href: "/occupier/login", label: "Occupier login" },
          { title: "Housing teams", copy: "Laura Zaluska leads our work with councils and probation teams.", href: "/local-authorities", label: "Speak to Laura" },
        ]}
      />
      <Band title="What could your property earn?" copy="Start with the postcode and number of bedrooms." href="/get-a-rent-offer" label="Get a rent offer" />
    </main>
  );
}
