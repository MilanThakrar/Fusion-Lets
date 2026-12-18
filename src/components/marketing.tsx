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
  ["Who pays the rent?", "Fusion Lets is your tenant. You receive a fixed sum every month, occupied or not, paid in full and on time. There is no commission, set-up fee or renewal cost."],
  ["Who will live in my property?", "We house people who need a home, including council placements. We agree the permitted use with you before signing, and we handle the tenancy."],
  ["What if the property is empty?", "There is no void deduction. You are paid the same fixed rent when the property is empty."],
  ["What if I want to sell?", "Talk to us about your plans. Check the notice periods and break clauses in your signed agreement before committing to a sale date."],
  ["Who looks after repairs?", "Our in-house team covers repairs and upkeep, and helps you keep gas, electrical and other certificates up to date. We also handle court action if a tenancy has to end."],
  ["What happens at handback?", "We compare the property with the original inventory, allowing for fair wear and tear. We agree access, outstanding actions and the return of keys with you."],
  ["How long is the agreement?", "You choose guaranteed rent for one to seven years. Seven years is one option, not the only one. The written offer sets the term, the start date and the notice periods."],
];

export const process: [string, string][] = [
  ["Tell us about the home", "Share the postcode, size and when it is free. Tell us if it would suit a family, a step-free household, or someone who needs to move quickly."],
  ["Agree who it is for", "We explain how the home will be used before you sign: a council placement, a private tenancy, a decant, or another stay we have agreed with you."],
  ["View and prepare", "We inspect the property, list any work, and agree the safety records needed before anyone moves in."],
  ["Choose the term", "Guaranteed rent can run for one to seven years. You choose the length. The rent is a fixed sum every month, with no void deduction and no agent fees."],
];

export const landlordBenefits: { title: string; copy: string; lead?: boolean }[] = [
  { title: "Guaranteed rent", copy: "A fixed sum every month, occupied or not.", lead: true },
  { title: "Zero void periods", copy: "You’re paid even when the property is empty." },
  { title: "£0 agent fees", copy: "No commission, set-up or renewal costs." },
  { title: "Maintenance handled", copy: "Our in-house team covers repairs and upkeep." },
  { title: "No late or missed rent", copy: "Paid in full and on time. Never chase again." },
  { title: "Renters’ Rights Act shield", copy: "The new tenancy rules and their risks stay off your plate." },
  { title: "No court risk", copy: "We handle the tenants and our own evictions." },
  { title: "We help you stay compliant", copy: "Our in-house team helps you keep your certificates up to date." },
];

function Tick() {
  return (
    <span className="tick" aria-hidden="true">
      <svg viewBox="0 0 16 16" width="16" height="16">
        <path d="M3 8.2 6.2 11.5 13 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

export function WhyLandlords() {
  return (
    <section className="section">
      <div className="wrap">
        <p className="eyebrow">Guaranteed income, zero hassle</p>
        <h2>Why landlords choose Fusion Lets</h2>
        <p>We take on the risk and the workload. You keep a fixed monthly income and complete peace of mind.</p>
        <div className="why">
          {landlordBenefits.map((item) => (
            <article key={item.title} className={item.lead ? "lead" : undefined}>
              <Tick />
              <h3>{item.title}</h3>
              <p>{item.copy}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
