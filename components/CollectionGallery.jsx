"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import ArtifactSearchBar from "@/components/ArtifactSearchBar";

export default function CollectionGallery({ exhibits, databaseUnavailable = false }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [period, setPeriod] = useState("all");
  const [museumQuery, setMuseumQuery] = useState("");
  const [museumResults, setMuseumResults] = useState([]);
  const [museumDatabaseAvailable, setMuseumDatabaseAvailable] = useState(true);
  const [museumBusy, setMuseumBusy] = useState(false);
  const [museumMessage, setMuseumMessage] = useState("");
  const periods = useMemo(
    () => [...new Set(exhibits.map((exhibit) => exhibit.period).filter(Boolean))].sort(),
    [exhibits]
  );
  const filtered = exhibits.filter((exhibit) => {
    const text = `${exhibit.name} ${exhibit.period} ${exhibit.summary}`.toLowerCase();
    return text.includes(query.trim().toLowerCase()) && (period === "all" || exhibit.period === period);
  });

  async function searchMuseum(event) {
    event.preventDefault();
    setMuseumBusy(true);
    setMuseumMessage("");
    try {
      const response = await fetch(`/api/collection-import?q=${encodeURIComponent(museumQuery)}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Search failed.");
      setMuseumResults(data.results || []);
      setMuseumDatabaseAvailable(data.databaseAvailable !== false);
      if (!data.results?.length) setMuseumMessage("No public-domain artworks with images found. Try another search.");
    } catch (error) {
      setMuseumMessage(error.message);
    } finally {
      setMuseumBusy(false);
    }
  }

  async function importArtwork(id) {
    setMuseumBusy(true);
    setMuseumMessage("");
    try {
      const response = await fetch("/api/collection-import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Import failed.");
      setMuseumResults((results) => results.map((item) => item.id === id ? { ...item, imported: true } : item));
      setMuseumMessage(data.alreadyImported ? "This artwork is already in your collection." : "Artwork added to your collection.");
      router.refresh();
    } catch (error) {
      setMuseumMessage(error.message);
    } finally {
      setMuseumBusy(false);
    }
  }

  return (
    <main className="pastora-collection-page min-h-screen bg-[#101512] px-5 py-8 text-[#f2eadc] sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mt-7"><ArtifactSearchBar compact /></div>

        <header className="mt-14 max-w-3xl">
          <p className="pastora-eyebrow">The Pastora collection · Index of stories</p>
          <h1 className="mt-4 font-serif text-5xl leading-[1.05] sm:text-6xl">Meet the things that <em className="text-[#d98e6b]">outlasted us.</em></h1>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-white/55">
            Browse supported exhibits, search by period, or bring a public-domain artwork into your collection.
          </p>
        </header>

        <section className="mt-8 rounded-2xl border border-[#d98e6b]/20 bg-white/[0.025] p-5 sm:p-6">
          <p className="pastora-eyebrow">Expand the archive</p>
          <h2 className="mt-3 font-serif text-3xl">Borrowed from the public domain.</h2>
          <p className="mt-2 text-sm leading-6 text-white/50">Search the Art Institute of Chicago’s open catalog and add a record to the Pastora collection.</p>
          <form onSubmit={searchMuseum} className="mt-4 flex flex-col gap-3 sm:flex-row">
            <label className="sr-only" htmlFor="museum-search">Search museum artworks</label>
            <input id="museum-search" value={museumQuery} onChange={(event) => setMuseumQuery(event.target.value)} minLength={2} maxLength={100} required placeholder="Try ‘ancient sculpture’ or an artwork title" className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none placeholder:text-white/35 focus:border-[#d98e6b]/60" />
            <button disabled={museumBusy} className="rounded-xl bg-[#d98e6b] px-5 py-3 text-sm font-medium text-[#17120b] disabled:opacity-50">{museumBusy ? "Please wait…" : "Search museum"}</button>
          </form>
          {museumMessage && <p role="status" className="mt-3 text-sm text-[#e5c28f]">{museumMessage}</p>}
          {museumResults.length > 0 && <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {museumResults.map((item) => <li key={item.id} className="overflow-hidden rounded-xl border border-white/10 bg-black/20">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.imageUrl} alt={item.name} className="h-40 w-full object-cover" />
              <div className="p-4">
                <h3 className="font-serif text-lg leading-snug">{item.name}</h3>
                <p className="mt-1 text-xs text-white/45">{[item.artist, item.period].filter(Boolean).join(" · ")}</p>
                {item.summary && <p className="mt-3 line-clamp-3 text-xs leading-5 text-white/55">{item.summary}</p>}
                <button type="button" onClick={() => importArtwork(item.id)} disabled={museumBusy || item.imported || !museumDatabaseAvailable} className="mt-4 w-full rounded-lg border border-[#d98e6b]/35 px-3 py-2 text-sm text-[#e5c28f] disabled:opacity-45">{item.imported ? "Already in collection" : museumDatabaseAvailable ? "Add to collection" : "Connect MongoDB to add"}</button>
              </div>
            </li>)}
          </ul>}
          <p className="mt-4 text-[11px] text-white/35">Metadata and images are from the Art Institute of Chicago. Descriptions are CC BY 4.0; images are filtered to public-domain records.</p>
          {museumResults.length > 0 && !museumDatabaseAvailable && <p className="mt-2 text-xs text-[#e7d2af]/75">MongoDB is needed to save an artwork to your collection.</p>}
        </section>

        {exhibits.length > 0 && (
          <div className="mt-8 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(220px,0.45fr)]">
            <label className="sr-only" htmlFor="collection-search">Search exhibits</label>
            <input
              id="collection-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by name or period"
              className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none placeholder:text-white/35 focus:border-[#d98e6b]/60"
            />
            <label className="sr-only" htmlFor="collection-period">Filter by period</label>
            <select
              id="collection-period"
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
              className="rounded-xl border border-white/10 bg-[#15130f] px-4 py-3 text-sm text-white/80 outline-none focus:border-[#d98e6b]/60"
            >
              <option value="all">All periods</option>
              {periods.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </div>
        )}

        {databaseUnavailable && (
          <div className="mt-6 rounded-xl border border-[#d98e6b]/20 bg-[#d98e6b]/[0.05] px-5 py-4 text-sm text-[#e7d2af]/80">
            Showing the included starter exhibit. Connect MongoDB to save imported artworks and build a persistent collection.
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] p-10 text-center">
            <p className="font-serif text-2xl text-white/60">
              {exhibits.length ? "No exhibits match this search" : "No exhibits in the collection yet"}
            </p>
            {!exhibits.length && (
              <p className="mt-3 text-sm text-white/40">Add exhibit details and images, then seed them into MongoDB.</p>
            )}
          </div>
        ) : (
          <>
            <p className="mt-8 text-xs uppercase tracking-[0.2em] text-white/35">
              {filtered.length} {filtered.length === 1 ? "exhibit" : "exhibits"}
            </p>
            <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((exhibit) => (
                <li key={exhibit.id} className="group overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.03] transition hover:border-[#d98e6b]/35">
                  <a href={`/artifacts/${exhibit.id}`} className="block h-full">
                    {exhibit.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={exhibit.imageUrl} alt={exhibit.name} className="h-56 w-full bg-black/20 object-cover transition group-hover:scale-[1.02]" />
                    ) : (
                      <div className="grid h-56 place-items-center bg-white/[0.03] font-serif text-4xl text-[#d98e6b]/35">M</div>
                    )}
                    <div className="p-6">
                      {exhibit.period && <p className="text-[11px] uppercase tracking-wider text-[#d98e6b]/70">{exhibit.period}</p>}
                      <h2 className="mt-2 font-serif text-2xl leading-tight">{exhibit.name}</h2>
                      <p className="mt-3 line-clamp-3 text-sm leading-6 text-white/55">{exhibit.summary}</p>
                      <p className="mt-5 text-sm text-[#d98e6b]">Read exhibit history →</p>
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </main>
  );
}
