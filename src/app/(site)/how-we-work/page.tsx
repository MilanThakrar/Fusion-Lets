import type { Metadata } from "next";
import Link from "next/link";
import { Band, Faq, Hero, Steps, process, questions } from "@/components/marketing";
import { QualityMarks } from "@/components/trust";

export const metadata: Metadata = { title: "How we work" };

export default function Page() {
  return (
    <main id="main">
      <Hero
        eyebrow="How we work"
        title="A home first. A let that the owner can follow."
        lede="The path from a first enquiry to someone having a front-door key is how Fusion Lets houses people, and how a property owner is paid."
        photo="keys"
        actions={<Link className="btn" href="/get-a-rent-offer">Get a rent offer</Link>}
      />
      <section className="section">
        <div className="wrap">
          <h2>Working with the owner</h2>
          <p>
            A property owner who calls us is a partner in housing someone, not only a source of a unit. One person at Fusion stays as the named contact for that home, so questions about rent, works and who will live there do not pass between several desks.
          </p>
          <p>
            We say plainly how the property will be used, which household it may suit, and what has to be finished before a move-in. The written offer is the place those points are fixed.
          </p>
        </div>
      </section>
      <Steps title="The journey" items={process} />
      <section className="section" id="temporary-accommodation">
        <div className="wrap">
          <h2>Temporary accommodation</h2>
          <p>
            In England, a housing authority has duties under Part 7 of the Housing Act 1996. Where it has reason to believe a person may be homeless, eligible for assistance and in priority need, it must secure interim accommodation while it makes enquiries. Where the main housing duty is owed, it must secure temporary accommodation until that duty ends. What is offered has to be suitable, including for the household’s needs and the location.
          </p>
          <p>
            Fusion Lets provides self-contained homes for those placements across London and nearby areas, including larger houses and level-access properties. We do not use the public site to describe an individual household.
          </p>
        </div>
      </section>
      <section className="section" id="private-sector-leasing">
        <div className="wrap">
          <h2>Private sector leasing, paid by the council</h2>
          <p>
            On a company let, the owner lets the property to Fusion Lets. We pay the owner the rent in the agreement. The council places the household and pays Fusion for that placement. The person housed is not the owner’s tenant, and the owner’s rent does not depend on chasing that household.
          </p>
          <p>
            This is different from a private rented sector offer, where a council ends the main homelessness duty by helping someone into a private tenancy of their own.
          </p>
        </div>
      </section>
      <section className="section" id="assured-shorthold">
        <div className="wrap">
          <h2>Assured shorthold tenancies</h2>
          <p>
            An assured shorthold tenancy under the Housing Act 1988 is the usual private rented tenancy in England. A private rented sector offer used to bring the main homelessness duty to an end has to be an assured shorthold tenancy of at least 12 months.
          </p>
          <p>
            Where Fusion lets directly to a household on that basis, the agreement is an assured shorthold tenancy and the offer says so. Where the home is used as temporary accommodation under a company let, the person housed is not given an assured shorthold tenancy of the owner’s property. The company let and the occupier’s agreement are separate documents.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <h2>Guaranteed rent, for a term you choose</h2>
          <p>
            Owners can agree a company let of one, two, three, four, five, six or seven years. Seven years is a choice, not the default. During the term in the agreement, Fusion pays the rent on the dates set out, including when there is a gap between one placement and the next. Notice periods and any break are in that same agreement.
          </p>
          <p>
            <Link href="/guaranteed-rent">Compare a company let with a private let</Link>
          </p>
        </div>
      </section>
      <section className="section" id="decant">
        <div className="wrap">
          <h2>Insurance accommodation</h2>
          <p>
            After a fire, a flood or another insured event, a household may be unable to stay while the home is repaired. An insurer’s alternative-accommodation cover is there to pay for a temporary home. Fusion Lets can provide that home, furnished to a standard the household can live in, for the period the insurer and the household need.
          </p>
          <h2>Decant accommodation</h2>
          <p>
            A decant is a temporary move so works can be done: major repairs, safety works, or a regeneration scheme. The request may come from a council, a social landlord, an insurer, or an owner. We agree the area, the size of the household, how long the works are expected to take, and what should be in the home before anyone moves.
          </p>
        </div>
      </section>
      <section className="section" id="cas">
        <div className="wrap">
          <h2>Leaving prison, and the Community Accommodation Service</h2>
          <p>
            The Housing Network describes Community Accommodation Service Tier 3 (CAS3) as temporary accommodation and support for adult prison leavers, for up to 84 nights from the first night of release. They say they deliver it with the Ministry of Justice, in consultation with the police, local authorities and His Majesty’s Prison and Probation Service. On their account, it is for people aged 18 or over who are at risk of homelessness on release from a custodial sentence supervised by the Probation Service, or who are moving on without a home from Approved Premises (CAS1) or from CAS2, and who consent and sign an accommodation compact. They describe furnished self-contained and shared homes, a welcome pack, and weekly visits from support officers.
          </p>
          <p>
            Fusion Lets’ own work is the home and the management of it. When a probation team or a council asks us for a place under the Ministry of Justice Community Accommodation Service, or for other prison-leave accommodation, we provide a self-contained property and look after the let. We do not publish case histories, licence conditions or support notes here.
          </p>
          <h3>The team</h3>
          <p>
            Laura Zaluska, Head of Local Authority Partnerships, is the person housing teams and probation teams speak to. She has more than eight years in statutory homelessness services with Hertfordshire and London authorities. Email <a href="mailto:Laura@fusionlets.co.uk">Laura@fusionlets.co.uk</a>.
          </p>
          <p>
            Sophie and Lauren look after the property once someone is living there. Sophie leads property management with Lauren, who is a senior property manager with experience in estate agency, housing associations, houses in multiple occupation and private renting. They handle the inventory, inspections and day-to-day repairs. Landlords who have reviewed Fusion Lets name them as the people who kept them informed.
          </p>
          <p>
            <Link href="/local-authorities">Council enquiries</Link>
            {" · "}
            <Link href="/about">Meet the team</Link>
          </p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <h2>Records before anyone moves in</h2>
          <p>
            The offer lists the certificates for that property. For a home in England that is usually a gas safety record where there is gas, an electrical installation condition report, an energy performance certificate, and working smoke and carbon monoxide alarms. A house in multiple occupation also needs the relevant licence and a fire risk assessment. We take those records onto the file and keep the dates in view. The owner remains responsible for the structure and for habitability. The agreement says who pays for each kind of work.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <h2>Making the house a home</h2>
          <p>
            Keys are handed over against an inventory. From that day the property is where someone sleeps, cooks and keeps their things. We stay in touch with the person living there about repairs, and with the owner about condition. At the end we check the home against the first inventory, allow for fair wear and tear, and agree the return of the keys.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <h2>Standards we work to</h2>
          <p>
            Information Commissioner’s Office, Property Redress, mydeposits, the Deposit Protection Service and ISO 9001. Setting the Standard is the pan-London inspection scheme for nightly paid temporary accommodation, led through the Commissioning Alliance.
          </p>
          <QualityMarks />
        </div>
      </section>
      <Faq title="Questions owners ask" items={questions} />
      <Band title="Talk to us about a property" copy="Start with the postcode and the number of bedrooms." href="/get-a-rent-offer" label="Get a rent offer" />
    </main>
  );
}
