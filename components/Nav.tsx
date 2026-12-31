import Link from "next/link";

export default function Nav() {
  return (
    <div className="nav-wrap">
      <nav className="nav" aria-label="Sections">
        <Link href="/#top" className="nav-name">
          <i aria-hidden="true" />
          Akhil Gogineni
        </Link>
        <Link href="/#work">Personal projects</Link>
        <Link href="/#experience">Experience</Link>
        <Link href="/#contact">Contact</Link>
      </nav>
    </div>
  );
}
