/** Public website routes. Staff, landlord and occupier apps are intentionally absent. */
export const publicRoutes = [
  { path: "/", title: "Home", nav: false },
  { path: "/how-we-work", title: "How we work", nav: "How we work" },
  { path: "/guaranteed-rent", title: "Guaranteed rent", nav: "Guaranteed rent" },
  { path: "/property-management", title: "Property management & condition", nav: false },
  { path: "/property-requirements", title: "Property requirements", nav: false },
  { path: "/get-a-rent-offer", title: "Request a rent offer", nav: false },
  { path: "/sell", title: "Sell your property", nav: false },
  { path: "/letting-agents", title: "For agents and deal sourcers", nav: "Agents" },
  { path: "/local-authorities", title: "For local authorities", nav: "Councils" },
  { path: "/insurance", title: "Insurance and decant accommodation", nav: "Insurers" },
  { path: "/resident-support", title: "Resident support", nav: false },
  { path: "/about", title: "Meet the team", nav: "Meet the team" },
  { path: "/case-studies", title: "Case studies & reviews", nav: false },
  { path: "/faq", title: "Frequently asked questions", nav: false },
  { path: "/contact", title: "Contact Fusion Lets", nav: "Contact" },
  { path: "/careers", title: "Careers & contractors", nav: false },
  { path: "/complaints", title: "Complaints", nav: false },
  { path: "/privacy", title: "Privacy & cookies", nav: false },
  { path: "/referral-terms", title: "Public referral terms", nav: false },
] as const;

export const primaryNav = publicRoutes.filter((route) => route.nav);
