export const landlordGroups = [
  {
    label: "Owner account",
    links: [
      ["/landlord", "Overview"],
      ["/landlord/properties", "My properties"],
      ["/landlord/statements", "Rent statements"],
      ["/landlord/documents", "Documents"],
      ["/landlord/repairs", "Repairs"],
    ] as [string, string][],
  },
];

export const occupierGroups = [
  {
    label: "Resident account",
    links: [
      ["/occupier", "My home"],
      ["/occupier/repairs/new", "Report a repair"],
      ["/occupier/repairs", "My requests"],
      ["/occupier/documents", "My documents"],
    ] as [string, string][],
  },
];

export const staffGroups = [
  {
    label: "Portfolio",
    links: [
      ["/admin/overview", "Overview"],
      ["/admin/properties", "Properties"],
      ["/admin/landlords", "Landlords"],
      ["/admin/occupiers", "Occupiers"],
      ["/admin/agreements", "Agreements"],
      ["/admin/bookings", "Bookings"],
      ["/admin/documents", "Documents"],
    ] as [string, string][],
  },
  {
    label: "Property management",
    links: [
      ["/admin/work", "Work queue"],
      ["/admin/compliance", "Compliance"],
      ["/admin/renewals", "Renewals"],
      ["/admin/repairs", "Repairs"],
    ] as [string, string][],
  },
  {
    label: "Business",
    links: [
      ["/admin/billing", "Billing"],
      ["/admin/reports", "Reporting"],
      ["/admin/access", "Staff access"],
      ["/admin/activity", "Activity"],
      ["/admin/inbox", "Staging inbox"],
    ] as [string, string][],
  },
];

export function isStaff(roles: string[]): boolean {
  return roles.some((role) =>
    ["administrator", "property_manager", "compliance", "billing", "finance_approver", "management"].includes(role),
  );
}
