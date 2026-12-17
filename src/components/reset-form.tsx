"use client";

import { useActionState } from "react";
import { requestReset, type FormState } from "@/app/actions";

export function ResetForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(requestReset, null);
  return (
    <form action={action}>
      <label htmlFor="reset-email">
        Forgotten password
        <input id="reset-email" name="email" type="email" autoComplete="username" required />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Sending…" : "Request a staging reset"}
      </button>
      <p className={state?.ok ? "status ok" : "status error"} role="status">
        {state?.message ?? ""}
      </p>
    </form>
  );
}
