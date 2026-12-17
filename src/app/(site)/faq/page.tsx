import type { Metadata } from "next";
import Link from "next/link";
import { Faq, Hero, questions } from "@/components/marketing";

export const metadata: Metadata = { title: "Frequently asked questions" };

export default function Page() {
  return (
    <main id="main">
      <Hero
        eyebrow="Help and information"
        title="Questions about letting to Fusion?"
        lede="Start with rent and occupancy, then see how we handle repairs, selling and handback."
        photo={null}
      />
      <Faq title="Rent and occupancy" items={questions.slice(0, 3)} />
      <Faq title="Looking after your property" items={questions.slice(3)} />
      <section className="band">
        <div className="wrap band-inner">
          <div>
            <h2>Still have a question?</h2>
            <p>Speak to the team about your circumstances.</p>
          </div>
          <Link className="btn" href="/contact">Contact us</Link>
        </div>
      </section>
    </main>
  );
}
