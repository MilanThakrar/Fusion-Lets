const boroughs: [string, string, string][] = [
  ["barnet", "Barnet", "svg"],
  ["bexley", "Bexley", "svg"],
  ["brent", "Brent", "svg"],
  ["bromley", "Bromley", "svg"],
  ["camden", "Camden", "svg"],
  ["croydon", "Croydon", "svg"],
  ["barking-dagenham", "Barking and Dagenham", "svg"],
  ["ealing", "Ealing", "svg"],
  ["enfield", "Enfield", "svg"],
  ["greenwich", "Greenwich", "svg"],
  ["hackney", "Hackney", "svg"],
  ["hammersmith-fulham", "Hammersmith and Fulham", "svg"],
  ["haringey", "Haringey", "svg"],
  ["harrow", "Harrow", "svg"],
  ["havering", "Havering", "svg"],
  ["hillingdon", "Hillingdon", "svg"],
  ["hounslow", "Hounslow", "svg"],
  ["kensington-chelsea", "Kensington and Chelsea", "svg"],
  ["kingston", "Kingston upon Thames", "svg"],
  ["lambeth", "Lambeth", "svg"],
  ["lewisham", "Lewisham", "svg"],
  ["merton", "Merton", "svg"],
  ["newham", "Newham", "svg"],
  ["redbridge", "Redbridge", "png"],
  ["richmond", "Richmond upon Thames", "svg"],
  ["islington", "Islington", "svg"],
  ["southwark", "Southwark", "svg"],
  ["sutton", "Sutton", "svg"],
  ["tower-hamlets", "Tower Hamlets", "svg"],
  ["waltham-forest", "Waltham Forest", "svg"],
  ["westminster", "Westminster", "svg"],
  ["wandsworth", "Wandsworth", "svg"],
];

const marks: { src: string; alt: string; href: string; dark?: boolean }[] = [
  { src: "/standards/ico.svg", alt: "Information Commissioner's Office", href: "https://ico.org.uk/" },
  { src: "/standards/prs-white.svg", alt: "Property Redress", href: "https://www.propertyredress.co.uk/", dark: true },
  { src: "/standards/mydeposits.svg", alt: "mydeposits", href: "https://www.mydeposits.co.uk/" },
  { src: "/standards/dps-white.svg", alt: "The Deposit Protection Service", href: "https://www.depositprotection.com/", dark: true },
  { src: "/standards/iso.svg", alt: "ISO 9001", href: "https://www.iso.org/standard/62085.html" },
];

export function QualityMarks() {
  return (
    <ul className="marks">
      {marks.map((mark) => (
        <li key={mark.alt} className={mark.dark ? "ondark" : undefined}>
          <a href={mark.href}>
            <img src={mark.src} alt={mark.alt} />
          </a>
        </li>
      ))}
    </ul>
  );
}

export function Boroughs() {
  return (
    <ul className="boroughs">
      {boroughs.map(([slug, name, ext]) => (
        <li key={slug}>
          <span>
            <img src={`/councils/${slug}.${ext}`} alt={`${name} council`} />
          </span>
        </li>
      ))}
    </ul>
  );
}
