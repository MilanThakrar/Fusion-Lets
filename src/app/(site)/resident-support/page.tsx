import type { Metadata } from "next";
import Link from "next/link";
import { Cards, Hero } from "@/components/marketing";

export const metadata: Metadata = { title: "Resident support" };

export default function Page() {
  return (
    <main id="main">
      <Hero
        eyebrow="For people living in a Fusion home"
        title="Help with your home."
        lede="Report a repair, check an existing request or contact property management on 01582 433 769."
        photo={null}
        actions={
          <>
            <Link className="btn" href="/occupier/login">Occupier login</Link>
            <a className="btn ghost" href="tel:01582433769">Call property management</a>
          </>
        }
      />
      <Cards
        title="What do you need?"
        items={[
          { title: "Urgent help", copy: "Use the urgent contact in your move-in pack for an emergency repair. For immediate danger to life, call 999.", href: "tel:01582433769", label: "Call the team" },
          { title: "A routine repair", copy: "Sign in to describe the issue, add photos and suggest a time for access.", href: "/occupier/login", label: "Report a repair" },
          { title: "Help with a move", copy: "Ask about access, keys or a handover appointment. Have your property reference ready.", href: "/contact", label: "Get in touch" },
        ]}
      />
      <section className="band">
        <div className="wrap band-inner">
          <div>
            <h2>Something went wrong?</h2>
            <p>Tell us what happened and how you would like us to help.</p>
          </div>
          <Link className="btn" href="/complaints">Raise a complaint</Link>
        </div>
      </section>
    </main>
  );
}
