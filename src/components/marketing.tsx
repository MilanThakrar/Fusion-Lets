import Link from "next/link";
import type { ReactNode } from "react";
import { Photo, type PhotoName } from "@/components/photo";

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
  photo?: PhotoName | null;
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
        {photo ? <Photo name={photo} /> : null}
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
  ["How long is the agreement?", "You choose a company let of one to seven years. Seven years is one option, not the only one. The written offer sets the term, the start date and the notice periods."],
];

export const process: [string, string][] = [
  ["Tell us about the home", "Share the postcode, size and when it is free. Tell us if it would suit a family, a step-free household, or someone who needs to move quickly."],
  ["Agree who it is for", "We explain how the home will be used before you sign: a council placement, a private tenancy, a decant, or another stay we have agreed with you."],
  ["View and prepare", "We inspect the property, list any work, and agree the safety records needed before anyone moves in."],
  ["Choose the term", "A company let can run for one to seven years. You choose the length. We pay the agreed rent from the start date, including a gap between placements during that term."],
];
