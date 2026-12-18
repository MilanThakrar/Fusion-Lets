"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { signOut } from "@/app/actions";
import { Brand } from "./brand";

export function PortalShell({
  home,
  section,
  name,
  groups,
  children,
}: {
  home: string;
  section: string;
  name: string;
  groups: { label: string; links: [string, string][] }[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const match = groups
    .flatMap((group) => group.links)
    .filter(([href]) => pathname === href || pathname.startsWith(`${href}/`))
    .sort((a, b) => b[0].length - a[0].length)[0];
  const title = match?.[1] ?? section;
  const current = match?.[0] ?? "";
  const [open, setOpen] = useState(false);
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);
  return (
    <div className="workspace">
      <aside className={open ? "open" : undefined}>
        <Brand href={home} tone="on-dark" />
        <button className="menu" type="button" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
          Menu
        </button>
        {groups.map((group) => (
          <nav key={group.label} aria-label={group.label}>
            <strong>{group.label}</strong>
            {group.links.map(([href, label]) => (
              <Link key={href} href={href} aria-current={href === current ? "page" : undefined}>
                {label}
              </Link>
            ))}
          </nav>
        ))}
        <form className="exit" action={signOut}>
          <button className="btn ghost" type="submit">
            Sign out
          </button>
        </form>
      </aside>
      <main id="main">
        <div className="toolbar">
          <span>
            {section} / {title}
          </span>
          <span className="person">
            <i aria-hidden="true">{initials}</i>
            {name}
          </span>
        </div>
        <div className="desk">
          <p className="muted">Fictional records · {new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", day: "2-digit", month: "long", year: "numeric" }).format(new Date())}</p>
          {children}
        </div>
      </main>
    </div>
  );
}
