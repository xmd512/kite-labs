import Link from "next/link";

export function Header() {
  return (
    <header className="shell flex items-center top justify-between pb-3">
      <Link href="/" className="inline-flex min-h-11 items-center font-display text-2xl font-extrabold no-underline">
        Kite
      </Link>
      <nav aria-label="Main">
        <Link href="/austin" className="link">
          All places
        </Link>
      </nav>
    </header>
  );
}
