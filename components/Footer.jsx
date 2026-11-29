const footerLinks = [
  { label: "How It Works", href: "/#how" },
  { label: "Scan", href: "/#scan" },
  { label: "Collections", href: "/collections" },
];

export default function Footer() {
  return (
    <footer
      id="about"
      className="border-t border-white/[0.06] bg-[#0b0a08]"
    >
      <div className="mx-auto max-w-7xl px-6 py-16 md:px-12">
        <div className="flex flex-col items-start justify-between gap-10 md:flex-row md:items-center">
          <div>
            <a href="#" className="font-serif text-2xl tracking-wide">
              Museum<span className="text-[#d9ad6f]">Verse</span>
            </a>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#f4ede0]/45">
              Turn every exhibit into an interactive story. Scan, discover,
              and experience history like never before.
            </p>
          </div>

          <ul className="flex flex-wrap gap-8">
            {footerLinks.map((l) => (
              <li key={l.label}>
                <a
                  href={l.href}
                  className="text-sm text-[#f4ede0]/50 transition hover:text-[#d9ad6f]"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/[0.06] pt-8 md:flex-row">
          <p className="text-xs tracking-widest text-white/25">
            MUSEUMVERSE · EXPLORE HISTORY DIFFERENTLY
          </p>
          <p className="text-xs text-[#f4ede0]/30">
            © {new Date().getFullYear()} MuseumVerse. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
