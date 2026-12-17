"use client";

import { useMemo, useState } from "react";
import { illustrativeIncome } from "@/lib/income";
import { formatPounds } from "@/lib/money";

const fields = [
  ["monthlyRent", "Private monthly rent (£)", "2100"],
  ["emptyWeeks", "Empty weeks per year", "3"],
  ["feePercent", "Management fee (%)", "10"],
  ["privateAnnualCosts", "Other annual private costs (£)", "200"],
  ["guaranteedMonthly", "Guaranteed monthly rent (£)", "1800"],
  ["guaranteedAnnualCosts", "Other annual guaranteed costs (£)", "200"],
] as const;

export function IncomeCalculator() {
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(fields.map(([key, , value]) => [key, value])),
  );
  const result = useMemo(() => {
    const numeric = Object.fromEntries(fields.map(([key]) => [key, values[key] === "" ? Number.NaN : Number(values[key])]));
    return illustrativeIncome({
      monthlyRent: numeric.monthlyRent,
      emptyWeeks: numeric.emptyWeeks,
      feePercent: numeric.feePercent,
      privateAnnualCosts: numeric.privateAnnualCosts,
      guaranteedMonthly: numeric.guaranteedMonthly,
      guaranteedAnnualCosts: numeric.guaranteedAnnualCosts,
    });
  }, [values]);

  return (
    <form className="card" id="income-calculator" onSubmit={(event) => event.preventDefault()}>
      <div className="fields">
        {fields.map(([key, label]) => (
          <label key={key} htmlFor={key}>
            {label}
            <input
              id={key}
              name={key}
              type="number"
              min={0}
              max={key === "emptyWeeks" ? 52 : key === "feePercent" ? 100 : undefined}
              step="any"
              value={values[key]}
              onChange={(event) => setValues((current) => ({ ...current, [key]: event.target.value }))}
            />
          </label>
        ))}
      </div>
      <p>Illustrative figures only. Both totals are before tax, finance and other costs you have not entered. The fee is applied to collected rent.</p>
      {result.ok ? (
        <div className="metric-row" aria-live="polite">
          <div className="metric">
            <span>Private letting</span>
            <strong>{formatPounds(result.privateAnnual)}</strong>
          </div>
          <div className="metric feature">
            <span>Guaranteed rent</span>
            <strong>{formatPounds(result.guaranteedAnnual)}</strong>
          </div>
        </div>
      ) : (
        <p className="status error" role="alert">
          {result.error}
        </p>
      )}
    </form>
  );
}
