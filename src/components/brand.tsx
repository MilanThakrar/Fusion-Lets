import Link from "next/link";

/** `on-dark` is the white wordmark for dark green backgrounds. */
export function Brand({ href = "/", tone = "on-light" }: { href?: string; tone?: "on-light" | "on-dark" }) {
  const src = tone === "on-dark" ? "/brand/wordmark-dark.png" : "/brand/wordmark-light.png";
  return (
    <Link className="brand" href={href}>
      <img src={src} alt="Fusion Lets" />
    </Link>
  );
}
