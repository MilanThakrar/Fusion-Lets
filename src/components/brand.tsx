import Link from "next/link";

/** Replace public/brand/mark.svg to swap the symbol without editing pages. */
export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link className="brand" href={href}>
      {/* The mark is a replaceable asset. */}
      <i aria-hidden="true">F</i>
      <span>
        Fusion <span>Lets</span>
      </span>
    </Link>
  );
}
