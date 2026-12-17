"use client";

import { useActionState } from "react";
import { confirmMfa, signIn, type FormState } from "@/app/actions";

export function LoginForm({ portal, mfa }: { portal: "landlord" | "occupier" | "staff"; mfa?: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(mfa ? confirmMfa : signIn, null);
  return (
    <form action={action}>
      <input type="hidden" name="portal" value={portal} />
      {mfa ? (
        <label htmlFor="code">
          Verification code
          <input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" required />
        </label>
      ) : (
        <>
          <label htmlFor="email">
            Email address
            <input id="email" name="email" type="email" autoComplete="username" required />
          </label>
          <label htmlFor="password">
            Password
            <input id="password" name="password" type="password" autoComplete="current-password" required />
          </label>
        </>
      )}
      <div className="actions">
        <button className="btn dark" type="submit" disabled={pending}>
          {pending ? "Checking…" : mfa ? "Verify and continue" : "Sign in"}
        </button>
      </div>
      <p className={state?.ok ? "status ok" : "status error"} role="alert">
        {state?.message ?? ""}
      </p>
    </form>
  );
}
