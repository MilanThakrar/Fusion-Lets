"use client";

import { useActionState } from "react";
import { submitEnquiry, type FormState } from "@/app/actions";

export function EnquiryForm({
  requestId,
  source,
  submitLabel,
  fields,
}: {
  requestId: string;
  source: string;
  submitLabel: string;
  fields: { name: string; label: string; type?: string; options?: string[]; full?: boolean }[];
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitEnquiry, null);
  return (
    <form className="card" action={action}>
      <input type="hidden" name="requestId" value={requestId} />
      <input type="hidden" name="source" value={source} />
      <div className="fields">
        {fields.map((field) => (
          <label key={field.name} className={field.full ? "full" : undefined} htmlFor={field.name}>
            {field.label}
            {field.options ? (
              <select id={field.name} name={field.name} defaultValue={field.options[0]}>
                {field.options.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            ) : field.type === "textarea" ? (
              <textarea id={field.name} name={field.name} />
            ) : (
              <input id={field.name} name={field.name} type={field.type ?? "text"} autoComplete={field.name === "email" ? "email" : undefined} />
            )}
          </label>
        ))}
        <label className="honeypot" htmlFor="companyUrl">
          Company website
          <input id="companyUrl" name="companyUrl" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <p>Preview only. Use example details. We store the enquiry once and do not send email.</p>
      <button className="btn dark" type="submit" disabled={pending}>
        {pending ? "Saving…" : submitLabel}
      </button>
      <p className={state?.ok ? "status ok" : "status error"} role="status" aria-live="polite">
        {state?.message ?? ""}
      </p>
    </form>
  );
}
