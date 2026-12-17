"use client";

import { useState } from "react";
import { useActionState } from "react";
import { requestReset, type FormState } from "@/app/actions";

export function ResetForm() {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<FormState, FormData>(requestReset, null);
  if (!open) {
    return (
      <p>
        <button className="textlink" type="button" onClick={() => setOpen(true)}>
          Forgotten your password?
        </button>
      </p>
    );
  }
  return (
    <form action={action}>
      <label htmlFor="reset-email">
        Email address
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
