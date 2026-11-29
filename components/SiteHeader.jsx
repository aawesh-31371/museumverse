"use client";

import Link from "next/link";
import { useState } from "react";

const links = [
  { href: "/collections", label: "Explore" },
  { href: "/search", label: "Search stories" },
  { href: "/about", label: "Our approach" },
];

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="pastora-header">
      <div className="pastora-header-inner">
        <Link href="/" className="pastora-wordmark" aria-label="Pastora home" onClick={() => setMenuOpen(false)}>
          <span className="pastora-mark" aria-hidden="true"><i /><i /><i /></span>
          <span>pastora<span className="pastora-wordmark-period">.</span></span>
        </Link>

        <nav className={`pastora-nav ${menuOpen ? "pastora-nav-open" : ""}`} aria-label="Main navigation">
          {links.map((link) => (
            <Link href={link.href} key={link.href} onClick={() => setMenuOpen(false)}>{link.label}</Link>
          ))}
          <Link className="pastora-nav-scan" href="/ar" onClick={() => setMenuOpen(false)}>
            <span aria-hidden="true">◎</span> Scan an exhibit
          </Link>
        </nav>

        <button
          className="pastora-menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span /><span />
        </button>
      </div>
    </header>
  );
}
