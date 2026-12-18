const SOURCES = {
  "rent-offer": "landlord-enquiries",
  acquisition: "acquisitions",
  "agent-referral": "agent-partnerships",
  council: "council-partnerships",
  insurance: "insurance-placements",
  contact: "contact",
  careers: "people",
  complaint: "customer-care",
  referral: "referrals",
} as const;

export type EnquirySource = keyof typeof SOURCES;

const CONTACT_TEAMS = [
  "landlord-enquiries",
  "property-management",
  "agent-partnerships",
  "council-partnerships",
  "acquisitions",
  "contact",
] as const;

const LIMITS = { name: 80, email: 120, phone: 30, text: 1000, postcode: 12, request: 80 };

const CASE_DETAIL =
  /case\s*(ref|file|number|id)|medical|nhs\s*number|household\s*name|date of birth|\bdob\b|diagnosis/i;

export type EnquiryInput = {
  requestId?: string;
  source?: string;
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
  postcode?: string;
  team?: string;
  companyUrl?: string;
  extra?: Record<string, string>;
};

export type ParsedEnquiry = {
  requestId: string;
  source: EnquirySource;
  assignedTeam: string;
  contactName: string;
  email: string;
  phone: string;
  payload: Record<string, string>;
};

export function parseEnquiry(input: EnquiryInput): { ok: true; value: ParsedEnquiry } | { ok: false; error: string } {
  if (input.companyUrl && input.companyUrl.trim()) {
    return { ok: false, error: "That submission was rejected." };
  }
  const source = input.source;
  if (!source || !(source in SOURCES)) return { ok: false, error: "Choose a valid enquiry type." };
  const requestId = (input.requestId ?? "").trim();
  if (!/^[0-9a-f-]{8,80}$/i.test(requestId)) return { ok: false, error: "The enquiry reference is missing." };
  const name = clean(input.name, LIMITS.name);
  const email = clean(input.email, LIMITS.email);
  const phone = clean(input.phone, LIMITS.phone);
  const message = clean(input.message, LIMITS.text);
  const postcode = clean(input.postcode, LIMITS.postcode).toUpperCase();
  if (!name || !email || !email.includes("@")) return { ok: false, error: "Enter your name and email address." };
  if ((source === "council" || source === "insurance") && CASE_DETAIL.test(`${message} ${name}`)) {
    return {
      ok: false,
      error: "Keep private household case details in your own secure channel.",
    };
  }
  const teamLabels: Record<string, (typeof CONTACT_TEAMS)[number]> = {
    "Landlord enquiries": "landlord-enquiries",
    "Property management": "property-management",
    "Letting agents": "agent-partnerships",
    "Local authorities": "council-partnerships",
    Acquisitions: "acquisitions",
  };
  let assignedTeam: string = SOURCES[source as EnquirySource];
  if (source === "contact" && input.team) {
    const mapped = teamLabels[input.team] ?? input.team;
    if (!CONTACT_TEAMS.includes(mapped as (typeof CONTACT_TEAMS)[number])) {
      return { ok: false, error: "Choose a Fusion Lets team." };
    }
    assignedTeam = mapped;
  }
  const payload: Record<string, string> = {};
  if (message) payload.message = message;
  if (postcode) payload.postcode = postcode;
  if (input.extra) {
    for (const [key, value] of Object.entries(input.extra)) {
      if ((source === "council" || source === "insurance") && /household|medical|case|dob|nhs/i.test(key)) {
        return { ok: false, error: "Keep private household case details in your own secure channel." };
      }
      payload[key.slice(0, 40)] = clean(value, LIMITS.text);
    }
  }
  return {
    ok: true,
    value: {
      requestId,
      source: source as EnquirySource,
      assignedTeam,
      contactName: name,
      email,
      phone,
      payload,
    },
  };
}

function clean(value: string | undefined, max: number): string {
  return (value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

export { SOURCES };
