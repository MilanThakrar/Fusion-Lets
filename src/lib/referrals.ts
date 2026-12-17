/**
 * The public £500 scheme and the agent commercial scheme are different offers.
 * Do not merge their terms.
 */
export const publicReferral = {
  id: "public-referral",
  title: "Public referral terms",
  audience: "Individuals aged 18 or over",
  summary:
    "The published £500 referral scheme is for eligible individual introductions. It is not an agent commission.",
  points: [
    "Individuals aged 18 or over may refer a landlord. Employees, immediate family, self-referrals and business introductions are excluded.",
    "The referrer needs the landlord’s permission before sharing contact details. The landlord must be new to Fusion Lets and sign within 30 days of the referral.",
    "Once the agreement has been signed and the property successfully let, the published terms say payment is due within 30 days.",
  ],
  paymentLabel: "£500 individual introduction",
} as const;

export const agentReferral = {
  id: "agent-referral",
  title: "Letting agent introductions",
  audience: "Letting agencies",
  summary:
    "Agent introductions are a commercial partnership. Eligibility, fee, payment trigger and timing are agreed in writing before a viewing. They are not the personal introduction scheme.",
  points: [
    "Register the lead with your agency, the postcode, the asking rent and the date available.",
    "Confirm who will liaise with the landlord and how the agency will be updated.",
    "Agree eligibility, fee, payment trigger and timing in writing before proceeding.",
    "Fusion Lets assesses the home and discusses any offer through the agreed contact.",
  ],
  paymentLabel: "Fee agreed in writing with the agency",
} as const;

export function referralSchemesAreDistinct(): boolean {
  const publicId: string = publicReferral.id;
  const agentId: string = agentReferral.id;
  const publicPay: string = publicReferral.paymentLabel;
  const agentPay: string = agentReferral.paymentLabel;
  return (
    publicId !== agentId &&
    publicPay !== agentPay &&
    !agentReferral.summary.includes("£500") &&
    !agentReferral.points.some((point) => point.includes("£500")) &&
    publicReferral.paymentLabel.includes("£500")
  );
}
