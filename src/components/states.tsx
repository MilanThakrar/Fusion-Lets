import Link from "next/link";

export function Denied({ message = "You do not have access to that record." }: { message?: string }) {
  return (
    <main className="denied wrap" id="main">
      <h1>Permission denied</h1>
      <p>{message}</p>
      <Link className="btn" href="/">
        Back to Fusion Lets
      </Link>
    </main>
  );
}

export function Empty({ title, message }: { title: string; message: string }) {
  return (
    <div className="empty card">
      <h2>{title}</h2>
      <p>{message}</p>
    </div>
  );
}
