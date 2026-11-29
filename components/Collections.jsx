import { connectDB } from "@/lib/mongodb";
import Artifact from "@/models/Artifact";
import { sampleArtifacts } from "@/lib/sample-artifacts";

export const dynamic = "force-dynamic";

export default async function Collections() {
  let items = [];
  if (process.env.MONGODB_URI) {
    try {
      await connectDB();
      items = await Artifact.find({}, "name period summary imageUrl")
        .sort({ createdAt: -1 })
        .limit(6)
        .lean();
    } catch {
      /* Use the included starter record while the database is unavailable. */
    }
  }
  if (!items.length) items = sampleArtifacts;

  return (
    <section
      id="collections"
      className="relative overflow-hidden border-t border-white/[0.06] bg-[#151c18]"
    >
      <div className="pointer-events-none absolute left-0 top-0 h-[400px] w-[400px] -translate-x-1/2 rounded-full bg-[#d98e6b]/[0.03] blur-[100px]" />

      <div className="relative mx-auto max-w-7xl px-6 py-24 md:px-12 md:py-32">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-[#d98e6b]">
              Field notes · 01
            </p>
            <h2 className="mt-5 font-serif text-4xl font-medium leading-tight md:text-5xl">
              Objects with{" "}
              <span className="italic text-[#d98e6b]">long memories.</span>
            </h2>
          </div>

          <a
            href="/collections"
            className="rounded-full border border-[#d98e6b]/40 px-6 py-2.5 text-sm text-[#d98e6b] transition hover:bg-[#d98e6b]/10"
          >
            Explore every story →
          </a>
        </div>

        {items.length === 0 ? (
          <div className="mt-16 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] p-12 text-center">
            <p className="font-serif text-2xl text-[#f2eadc]/50">
              Stories are being catalogued
            </p>
            <p className="mt-3 text-sm text-[#f2eadc]/35">
              The collection will grow as new histories are added.
            </p>
          </div>
        ) : (
          <ul className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((a) => (
              <li
                key={String(a._id || a.id)}
                className="group overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.03] transition hover:border-[#d98e6b]/25"
              >
                <a href={`/artifacts/${a._id || a.id}`} className="block">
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
                      <p className="mt-1.5 text-xs uppercase tracking-wide text-[#d98e6b]/70">
                        {a.period}
                      </p>
                    )}
                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#f2eadc]/55">
                      {a.summary}
                    </p>
                    <p className="mt-5 text-sm text-[#d98e6b]">Read exhibit history →</p>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        )}

        {items.length > 0 && (
          <a
            href="/collections"
            className="mt-10 inline-flex rounded-full border border-[#d98e6b]/40 px-6 py-3 text-sm text-[#d98e6b] transition hover:bg-[#d98e6b]/10"
          >
            Browse all exhibits →
          </a>
        )}
      </div>
    </section>
  );
}
