"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Brand } from "./brand";
import { primaryNav } from "@/lib/public-routes";

export function SiteHeader() {
  const current = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="utility">
        <div className="wrap">
          <span>London & surrounding areas</span>
          <nav aria-label="Account links">
            <Link href="/resident-support">Resident support</Link>
            <Link href="/landlord/login">Landlord login</Link>
            <Link href="/occupier/login">Occupier login</Link>
          </nav>
        </div>
      </div>
      <header className="mast">
        <div className="wrap">
          <Brand />
          <nav className="nav" aria-label="Primary">
            {primaryNav.map((item) => (
              <Link key={item.path} href={item.path} aria-current={current === item.path ? "page" : undefined}>
                {item.nav}
              </Link>
            ))}
          </nav>
          <Link className="btn topcta" href="/get-a-rent-offer">
            Get a rent offer
          </Link>
          <button className="menu" type="button" aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen((value) => !value)}>
            Menu
          </button>
        </div>
        <nav id="mobile-nav" className={open ? "mobile-nav open" : "mobile-nav"} hidden={!open}>
          {primaryNav.map((item) => (
            <Link key={item.path} href={item.path}>
              {item.nav}
            </Link>
          ))}
          <Link href="/resident-support">Resident support</Link>
          <Link href="/landlord/login">Landlord login</Link>
          <Link href="/occupier/login">Occupier login</Link>
        </nav>
      </header>
    </>
  );
}
