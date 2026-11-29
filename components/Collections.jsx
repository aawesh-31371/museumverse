import { connectDB } from "@/lib/mongodb";
import Artifact from "@/models/Artifact";

export const dynamic = "force-dynamic";

export default async function Collections() {
  let items = [];
  try {
    await connectDB();
    items = await Artifact.find({}, "name period summary imageUrl")
      .sort({ createdAt: -1 })
      .limit(6)
      .lean();
  } catch {
    /* database not reachable: render the empty state */
  }

  return (
    <section
      id="collections"
      className="relative overflow-hidden border-t border-white/[0.06] bg-[#0d0c09]"
    >
      <div className="pointer-events-none absolute left-0 top-0 h-[400px] w-[400px] -translate-x-1/2 rounded-full bg-[#d9ad6f]/[0.03] blur-[100px]" />

      <div className="relative mx-auto max-w-7xl px-6 py-28 md:px-12 md:py-36">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-[#d9ad6f]">
              Our Collection
            </p>
            <h2 className="mt-5 font-serif text-4xl font-medium leading-tight md:text-5xl">
              Recently{" "}
              <span className="italic text-[#d9ad6f]">discovered.</span>
            </h2>
          </div>

          <a
            href="#scan"
            className="rounded-full border border-[#d9ad6f]/40 px-6 py-2.5 text-sm text-[#d9ad6f] transition hover:bg-[#d9ad6f]/10"
          >
            Upload an exhibit photo →
          </a>
        </div>

        {items.length === 0 ? (
          <div className="mt-16 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] p-12 text-center">
            <p className="font-serif text-2xl text-[#f4ede0]/50">
              No artifacts yet
            </p>
            <p className="mt-3 text-sm text-[#f4ede0]/35">
              Add an exhibit to <code className="rounded bg-white/10 px-2 py-1 text-xs">scripts/seed.mjs</code>{" "}
              and seed it into MongoDB to begin the collection.
            </p>
          </div>
        ) : (
          <ul className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((a) => (
              <li
                key={String(a._id)}
                className="group overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.03] transition hover:border-[#d9ad6f]/25"
              >
                <a href={`/artifacts/${a._id}`} className="block">
                  {a.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={a.imageUrl}
                      alt={a.name}
                      className="h-52 w-full object-cover transition group-hover:scale-[1.03]"
                    />
                  )}
                  <div className="p-6">
                    <h3 className="font-serif text-xl leading-tight">{a.name}</h3>
                    {a.period && (
                      <p className="mt-1.5 text-xs uppercase tracking-wide text-[#d9ad6f]/70">
                        {a.period}
                      </p>
                    )}
                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#f4ede0]/55">
                      {a.summary}
                    </p>
                    <p className="mt-5 text-sm text-[#d9ad6f]">Read exhibit history →</p>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        )}

        {items.length > 0 && (
          <a
            href="/collections"
            className="mt-10 inline-flex rounded-full border border-[#d9ad6f]/40 px-6 py-3 text-sm text-[#d9ad6f] transition hover:bg-[#d9ad6f]/10"
          >
            Browse all exhibits →
          </a>
        )}
      </div>
    </section>
  );
}
