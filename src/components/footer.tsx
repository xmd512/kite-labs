import Link from "next/link";

export function Footer() {
  return (
    <footer className="shell py-6">
      <nav aria-label="More" className="flex flex-wrap gap-x-6">
        <Link href="/about" className="link">How we check</Link>
        <Link href="/agents" className="link">For agents</Link>
        <Link href="/install" className="link browser-only">Add to home screen</Link>
        <Link href="/pass" className="link">Member pass</Link>
      </nav>
    </footer>
  );
}
