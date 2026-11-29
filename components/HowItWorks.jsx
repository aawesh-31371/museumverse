const steps = [
  {
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3">
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <path d="m21 15-5-5L5 21" />
      </svg>
    ),
    title: "Take or choose a photo",
    text: "Use a photo of a statue, building, monument or any exhibit you encounter.",
  },
  {
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3">
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.35-4.35" />
      </svg>
    ),
    title: "We check our collection first",
    text: "Your image is compared with the exhibit records that Pastora can recognize.",
  },
  {
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3">
        <path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ),
    title: "Uncover its full history",
    text: "Open the record, read the context, and continue to its source for more.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how" className="pastora-how-section relative overflow-hidden border-t border-white/[0.06] bg-[#151c18]">
      {/* Subtle radial glow */}
      <div className="pointer-events-none absolute left-1/2 top-0 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-[#d98e6b]/[0.04] blur-[120px]" />

      <div className="relative mx-auto max-w-7xl px-6 py-28 md:px-12 md:py-36">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.35em] text-[#d98e6b]">
            Three gentle steps
          </p>
          <h2 className="mx-auto mt-5 max-w-2xl font-serif text-4xl font-medium leading-tight md:text-5xl">
            From looking to{" "}
            <span className="italic text-[#d98e6b]">understanding.</span>
          </h2>
        </div>

        <ol className="mt-20 grid gap-8 md:grid-cols-3">
          {steps.map((s, i) => (
            <li
              key={s.title}
              className="group rounded-2xl border border-white/[0.08] bg-white/[0.03] p-8 transition hover:border-[#d98e6b]/30 hover:bg-[#d98e6b]/[0.04]"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#d98e6b]/20 bg-[#d98e6b]/10 text-[#d98e6b] transition group-hover:bg-[#d98e6b]/20">
                  {s.icon}
                </div>
                <span className="font-serif text-3xl text-[#d98e6b]/40">
                  0{i + 1}
                </span>
              </div>
              <h3 className="mt-6 text-xl font-medium">{s.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-[#f2eadc]/55">
                {s.text}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
