"use client";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <main className="wrap" id="main">
      <h1>Something went wrong</h1>
      <p>{error.message || "The page could not be loaded."}</p>
      <button className="btn" type="button" onClick={() => reset()}>
        Try again
      </button>
    </main>
  );
}
