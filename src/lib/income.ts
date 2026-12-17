export type IncomeInput = {
  monthlyRent: number;
  emptyWeeks: number;
  feePercent: number;
  privateAnnualCosts: number;
  guaranteedMonthly: number;
  guaranteedAnnualCosts: number;
};

export type IncomeResult =
  | { ok: true; privateAnnual: number; guaranteedAnnual: number; illustrative: true }
  | { ok: false; error: string };

function bad(value: number): boolean {
  return !Number.isFinite(value);
}

/**
 * Annual private income =
 * monthly rent × 12 × (52 − empty weeks) / 52 × (1 − fee percentage / 100) − private annual costs.
 * Guaranteed income = agreed monthly rent × 12 − its annual costs.
 * Both results are rounded to the nearest pound and are illustrative.
 */
export function illustrativeIncome(input: IncomeInput): IncomeResult {
  const fields = [
    input.monthlyRent,
    input.emptyWeeks,
    input.feePercent,
    input.privateAnnualCosts,
    input.guaranteedMonthly,
    input.guaranteedAnnualCosts,
  ];
  if (fields.some(bad)) return { ok: false, error: "Enter each amount, percentage and number of weeks." };
  if (fields.some((value) => value < 0)) {
    return { ok: false, error: "Amounts, weeks and fees cannot be negative." };
  }
  if (input.emptyWeeks > 52) return { ok: false, error: "Empty weeks must be between 0 and 52." };
  if (input.feePercent > 100) return { ok: false, error: "The management fee must be between 0 and 100%." };
  const privateAnnual = Math.round(
    input.monthlyRent * 12 * ((52 - input.emptyWeeks) / 52) * (1 - input.feePercent / 100) -
      input.privateAnnualCosts,
  );
  const guaranteedAnnual = Math.round(input.guaranteedMonthly * 12 - input.guaranteedAnnualCosts);
  return { ok: true, privateAnnual, guaranteedAnnual, illustrative: true };
}
