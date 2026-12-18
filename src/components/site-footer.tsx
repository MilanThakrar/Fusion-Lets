import Link from "next/link";
import { Brand } from "./brand";

const columns = [
  {
    title: "Property owners",
    links: [
      ["/how-we-work", "How we work"],
      ["/guaranteed-rent", "Guaranteed rent"],
      ["/property-management", "Property management & condition"],
      ["/property-requirements", "Property requirements"],
      ["/areas", "Areas we cover"],
      ["/sell", "Sell your property"],
      ["/get-a-rent-offer", "Request a rent offer"],
    ],
  },
  {
    title: "Work with us",
    links: [
      ["/letting-agents", "For letting agents"],
      ["/local-authorities", "For local authorities"],
      ["/about", "About Fusion Lets"],
      ["/case-studies", "Case studies & reviews"],
      ["/careers", "Careers & contractors"],
      ["/contact", "Contact Fusion Lets"],
    ],
  },
  {
    title: "Help & information",
    links: [
      ["/resident-support", "Resident support"],
      ["/faq", "Frequently asked questions"],
      ["/complaints", "Complaints"],
      ["/privacy", "Privacy & cookies"],
      ["/referral-terms", "Public referral terms"],
    ],
  },
] as const;

export function SiteFooter() {
  return (
    <footer className="sitefoot">
      <div className="wrap">
        <div className="footgrid">
          <div>
            <Brand />
            <p>London, Luton and Heathrow</p>
            <p>
              <a href="tel:02038794293">020 3879 4293</a>
              <a href="mailto:info@fusionlets.co.uk">info@fusionlets.co.uk</a>
            </p>
          </div>
          {columns.map((column) => (
            <div key={column.title}>
              <strong>{column.title}</strong>
              {column.links.map(([href, label]) => (
                <Link key={href} href={href}>
                  {label}
                </Link>
              ))}
            </div>
          ))}
        </div>
        <div className="footline">
          <span>Fusion Lets Limited</span>
          <span>Photographs: Little Green Street by No Swan So Fine (CC BY-SA 4.0); Haringey houses by Acabashi (CC BY-SA 4.0); room by benjgibbs (CC BY 2.0); sitting room by Rabia Tirmazi (CC BY-SA 3.0).</span>
        </div>
      </div>
    </footer>
  );
}
