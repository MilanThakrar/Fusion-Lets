import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap" id="main">
      <h1>Page not found</h1>
      <p>That address is not on the Fusion Lets website.</p>
      <Link className="btn" href="/">
        Go to the home page
      </Link>
    </main>
  );
}
