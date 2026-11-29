export default function ScanSection() {
  return (
    <section className="relative overflow-hidden border-t border-white/[0.06] bg-[#0b0a08]">
      {/* Decorative accent */}
      <div className="pointer-events-none absolute right-0 top-1/2 h-[600px] w-[600px] -translate-y-1/2 translate-x-1/2 rounded-full bg-[#d9ad6f]/[0.03] blur-[100px]" />

      <div className="relative mx-auto max-w-7xl px-6 py-28 md:px-12 md:py-36">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs uppercase tracking-[0.35em] text-[#d9ad6f]">
            Why MuseumVerse?
          </p>

          <h2 className="mt-5 font-serif text-4xl font-medium leading-tight md:text-5xl">
            Every image holds{" "}
            <span className="italic text-[#d9ad6f]">a story.</span>
          </h2>

          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-[#f4ede0]/60">
            Our database grows with every scan. When you discover something new,
            it becomes part of the collection — and the next person to scan it
            gets an instant answer.
          </p>
        </div>

        <div className="mt-20 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[
            {
              stat: "10K+",
              label: "Artifacts catalogued",
              desc: "Spanning 5,000 years of human civilization.",
            },
            {
              stat: "50ms",
              label: "Average match time",
              desc: "Lightning-fast image comparison against our database.",
            },
            {
              stat: "97%",
              label: "Identification accuracy",
              desc: "Powered by advanced image recognition models.",
            },
            {
              stat: "∞",
              label: "Stories to uncover",
              desc: "Every scan adds a new chapter to our collection.",
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-7 transition hover:border-[#d9ad6f]/25"
            >
              <p className="font-serif text-4xl text-[#d9ad6f]">{item.stat}</p>
              <p className="mt-3 text-sm font-medium tracking-wide">
                {item.label}
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-[#f4ede0]/45">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
