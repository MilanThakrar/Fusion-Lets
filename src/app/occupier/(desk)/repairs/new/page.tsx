import { RepairForm } from "@/components/repair-form";

export default function Page() {
  return (
    <>
      <h1>Report a repair</h1>
      <div className="card">
        <h2>Urgent help</h2>
        <p>For urgent issues call property management on 01582 433 769. If there is immediate danger to life, call 999.</p>
      </div>
      <RepairForm />
    </>
  );
}
