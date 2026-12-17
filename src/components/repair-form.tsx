"use client";

import { useActionState } from "react";
import { sendRepair, type FormState } from "@/app/actions";

export function RepairForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(sendRepair, null);
  return (
    <form className="card" action={action}>
      <div className="fields">
        <label htmlFor="room">
          Room
          <select id="room" name="room" defaultValue="Kitchen">
            <option>Kitchen</option>
            <option>Bathroom</option>
            <option>Bedroom</option>
            <option>Other</option>
          </select>
        </label>
        <label htmlFor="issue">
          Issue
          <select id="issue" name="issue" defaultValue="Plumbing">
            <option>Plumbing</option>
            <option>Heating</option>
            <option>Electrical</option>
            <option>Other</option>
          </select>
        </label>
        <label className="full" htmlFor="details">
          What happened?
          <textarea id="details" name="details" required />
        </label>
        <label className="full" htmlFor="access">
          Access times?
          <input id="access" name="access" />
        </label>
        <label className="full" htmlFor="photo">
          Photo (optional PDF, JPEG or PNG)
          <input id="photo" name="photo" type="file" accept="application/pdf,image/jpeg,image/png" />
        </label>
      </div>
      <button className="btn dark" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Submit repair request"}
      </button>
      <p className={state?.ok ? "status ok" : "status error"} role="status">
        {state?.message ?? ""}
      </p>
    </form>
  );
}
