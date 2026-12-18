import type { Metadata } from "next";
import Link from "next/link";
import { Band, Faq, Hero, questions } from "@/components/marketing";

export const metadata: Metadata = { title: "Property management & condition" };

const rows = [
  ["Day-to-day repairs", "Our in-house team covers repairs and upkeep", "You are told what was done"],
  ["Structural problems", "Report and arrange access", "Arrange necessary structural work"],
  ["Inspections", "Record condition and follow up", "Review any actions for the owner"],
  ["Handback", "Compare with the original inventory", "Review the condition and collect keys"],
];

export default function Page() {
  return (
    <main id="main">
      <Hero
        eyebrow="Property management"
        title="How we care for your property."
        lede="Our in-house team covers repairs and upkeep, and helps you keep your certificates up to date. An inventory records the starting condition."
        photo="keys"
        actions={
          <>
            <Link className="btn" href="/get-a-rent-offer">Get a rent offer</Link>
            <Link className="btn ghost" href="/landlord/login">Landlord login</Link>
          </>
        }
      />
      <section className="section">
        <div className="wrap">
          <h2>Who handles what?</h2>
          <p>Your signed agreement sets out the exact responsibilities.</p>
          <table>
            <thead>
              <tr>
                <th scope="col">Issue</th>
                <th scope="col">Fusion Lets</th>
                <th scope="col">Property owner</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell) => (
                    <td key={cell} data-label={cell === row[0] ? "Issue" : cell === row[1] ? "Fusion Lets" : "Property owner"}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <Faq title="During the agreement" items={questions.slice(4)} />
      <Band title="What could your property earn?" copy="Start with the postcode and number of bedrooms." href="/get-a-rent-offer" label="Get a rent offer" />
    </main>
  );
}
