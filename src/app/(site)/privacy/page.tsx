import type { Metadata } from "next";
import { Hero } from "@/components/marketing";

export const metadata: Metadata = { title: "Privacy & cookies" };

export default function Page() {
  return (
    <main id="main">
      <Hero
        eyebrow="Your information"
        title="How we use your details."
        lede="Our privacy notice explains the information we collect, how we use it and how to contact us about your data."
        photo={null}
      />
      <section className="section">
        <div className="wrap">
          <h2>Your information and choices</h2>
          <h3>Enquiries and accounts</h3>
          <p>We use enquiry details to respond to your request. When managing a property, we may need tenancy details, payment records and contractor information.</p>
          <h3>Cookies</h3>
          <p>This development site uses no analytics or advertising cookies. A live service will need a notice covering the tools it uses.</p>
          <h3>Contact</h3>
          <p>For a question or request about personal information, email info@fusionlets.co.uk.</p>
          <p>
            <a href="https://www.fusionlets.co.uk/privacy-policy">Read the current privacy notice</a>
          </p>
        </div>
      </section>
    </main>
  );
}
