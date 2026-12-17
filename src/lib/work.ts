import { diffDays, exposureNights } from "./dates";

export type QueueItem = {
  id: string;
  priority: "Urgent" | "Open" | "Due soon" | "Review";
  title: string;
  propertyId: string;
  property: string;
  dueOn: string;
  owner: string;
  ownerAccountId: string;
  reason: string;
  kind: string;
};

export type QueueSource = {
  today: string;
  properties: {
    id: string;
    address: string;
    manager: string;
    managerAccountId: string;
    leaseFinish: string;
    bookingDeparture: string | null;
    bookingReference: string | null;
  }[];
  certificates: { id: string; propertyId: string; title: string; expiresOn: string; status: string }[];
  repairs: { id: string; propertyId: string; title: string; dueOn: string; status: string }[];
};

export function buildWorkQueue(source: QueueSource): QueueItem[] {
  const items: QueueItem[] = [];
  const property = (id: string) => source.properties.find((row) => row.id === id)!;
  for (const certificate of source.certificates) {
    const home = property(certificate.propertyId);
    const days = diffDays(source.today, certificate.expiresOn);
    if (certificate.status === "expired" || days < 0) {
      items.push({
        id: certificate.id,
        priority: "Urgent",
        title: certificate.title,
        propertyId: home.id,
        property: home.address,
        dueOn: certificate.expiresOn,
        owner: home.manager,
        ownerAccountId: home.managerAccountId,
        reason: `Certificate expired on ${certificate.expiresOn}.`,
        kind: "compliance",
      });
    } else if (days <= 30) {
      items.push({
        id: certificate.id,
        priority: "Due soon",
        title: certificate.title,
        propertyId: home.id,
        property: home.address,
        dueOn: certificate.expiresOn,
        owner: home.manager,
        ownerAccountId: home.managerAccountId,
        reason: `Evidence due in ${days} days.`,
        kind: "compliance",
      });
    }
  }
  for (const repair of source.repairs) {
    if (repair.status === "closed") continue;
    const home = property(repair.propertyId);
    items.push({
      id: repair.id,
      priority: "Open",
      title: repair.title,
      propertyId: home.id,
      property: home.address,
      dueOn: repair.dueOn,
      owner: home.manager,
      ownerAccountId: home.managerAccountId,
      reason: "Open repair.",
      kind: "repair",
    });
  }
  for (const home of source.properties) {
    if (home.bookingDeparture) {
      const days = diffDays(source.today, home.bookingDeparture);
      if (days >= 0 && days <= 90) {
        items.push({
          id: `booking-${home.id}`,
          priority: "Review",
          title: "Booking end",
          propertyId: home.id,
          property: home.address,
          dueOn: home.bookingDeparture,
          owner: home.manager,
          ownerAccountId: home.managerAccountId,
          reason: `Departure in ${days} days. Booking ${home.bookingReference ?? ""} ends ${home.bookingDeparture}.`.trim(),
          kind: "booking",
        });
      }
    }
    const leaseDays = diffDays(source.today, home.leaseFinish);
    if (leaseDays >= 0 && leaseDays <= 90) {
      const nights =
        home.bookingDeparture && home.bookingDeparture < home.leaseFinish
          ? exposureNights(home.bookingDeparture, home.leaseFinish)
          : 0;
      items.push({
        id: `lease-${home.id}`,
        priority: "Review",
        title: "Agreement end",
        propertyId: home.id,
        property: home.address,
        dueOn: home.leaseFinish,
        owner: home.manager,
        ownerAccountId: home.managerAccountId,
        reason:
          nights > 0
            ? `Lease ends in ${leaseDays} days, with ${nights} nights between departure and the last lease day.`
            : `Lease ends in ${leaseDays} days.`,
        kind: "agreement",
      });
    }
  }
  const rank = { Urgent: 0, Open: 1, "Due soon": 2, Review: 3 };
  return items.sort((a, b) => rank[a.priority] - rank[b.priority] || a.dueOn.localeCompare(b.dueOn));
}

export function queueCounts(items: QueueItem[], today: string) {
  const urgent = items.filter((item) => item.priority === "Urgent").length;
  const due30 = items.filter((item) => {
    const days = diffDays(today, item.dueOn);
    return days >= 0 && days <= 30;
  }).length;
  const due60 = items.filter((item) => {
    const days = diffDays(today, item.dueOn);
    return days >= 31 && days <= 60;
  }).length;
  return { urgent, due30, due60 };
}
