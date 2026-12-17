import Link from "next/link";
import type { ReactNode } from "react";

export function Hero({
  eyebrow,
  title,
  lede,
  actions,
  photo = "terrace",
  variant,
}: {
  eyebrow: string;
  title: string;
  lede: string;
  actions?: ReactNode;
  photo?: "terrace" | "living" | "keys" | "block" | null;
  variant?: "home" | "alt";
}) {
  const kind = variant ?? (photo === null ? "alt" : "");
  return (
    <section className={kind ? `hero ${kind}` : "hero"}>
      <div className={photo ? "wrap split" : "wrap"}>
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p>{lede}</p>
          {actions ? <div className="actions">{actions}</div> : null}
        </div>
        {photo ? <div className={`photo ${photo}`} role="img" aria-label="Illustrative property photograph" /> : null}
      </div>
    </section>
  );
}

export function Stats({ items }: { items: [string, string][] }) {
  return (
    <section className="stats">
      <div className="wrap">
        {items.map(([value, label]) => (
          <div className="stat" key={label}>
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Cards({ title, items }: { title: string; items: { title: string; copy: string; href?: string; label?: string }[] }) {
  return (
    <section className="section">
      <div className="wrap">
        <h2>{title}</h2>
        <div className="grid">
          {items.map((item) => (
            <article className="card" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.copy}</p>
              {item.href && item.label ? <Link href={item.href}>{item.label}</Link> : null}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Steps({ title, items }: { title: string; items: [string, string][] }) {
  return (
    <section className="section">
      <div className="wrap">
        <h2>{title}</h2>
        <div className="steps">
          {items.map(([heading, copy], index) => (
            <div className="step" key={heading}>
              <span>Step {index + 1}</span>
              <h3>{heading}</h3>
              <p>{copy}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Band({ title, copy, href, label }: { title: string; copy: string; href: string; label: string }) {
  return (
    <section className="band">
      <div className="wrap band-inner">
        <div>
          <h2>{title}</h2>
          <p>{copy}</p>
        </div>
        <Link className="btn" href={href}>
          {label}
        </Link>
      </div>
    </section>
  );
}

export function Faq({ title, items }: { title: string; items: [string, string][] }) {
  return (
    <section className="section">
      <div className="wrap faq">
        <h2>{title}</h2>
        {items.map(([question, answer]) => (
          <details key={question}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export const questions: [string, string][] = [
  ["Who pays the rent?", "Fusion Lets becomes your contractual tenant. We pay the agreed rent directly to you on the dates in your company let agreement."],
  ["Who will live in my property?", "We work with local authorities to provide temporary homes for households. We agree the permitted use and occupancy with you before signing."],
  ["What if the property is empty?", "Your agreement sets out when payments start and end. During the agreed guarantee period, a gap between placements does not interrupt your rent."],
  ["What if I want to sell?", "Talk to us about your plans. Check the notice periods and break clauses in your signed agreement before committing to a sale date."],
  ["Who looks after repairs?", "We coordinate day-to-day issues arising from occupation. The owner retains responsibility for the structure and habitability. Your agreement details who pays for each type of work."],
  ["What happens at handback?", "We compare the property with the original inventory, allowing for fair wear and tear. We agree access, outstanding actions and the return of keys with you."],
];

export const process: [string, string][] = [
  ["Tell us about the property", "Share its postcode, size and availability. We’ll arrange a viewing if it could be a match."],
  ["Review your offer", "We set out the rent, term, start date, notice periods and any work required."],
  ["Hand over the keys", "We record the condition and take over day-to-day management. Rent starts on the agreed date."],
  ["Plan the next step", "We discuss renewal or handback with you and check the home against the original inventory."],
];
