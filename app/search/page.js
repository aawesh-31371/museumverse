import ArtifactSearchBar from "@/components/ArtifactSearchBar";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Search History | MuseumVerse",
  description: "Search historical information about artifacts, monuments, and places.",
};

async function searchWikipedia(query) {
  const params = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: query,
    gsrnamespace: "0",
    gsrlimit: "12",
    prop: "extracts|pageimages|info",
    inprop: "url",
    exintro: "1",
    explaintext: "1",
    exchars: "1200",
    piprop: "thumbnail",
    pithumbsize: "1000",
    format: "json",
    formatversion: "2",
  });
  const response = await fetch(`https://en.wikipedia.org/w/api.php?${params}`, {
    headers: { "User-Agent": "MuseumVerse/1.0 (museum history search)" },
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error("History search is temporarily unavailable.");
  const data = await response.json();
  return (data.query?.pages || []).map((page) => ({
    id: page.pageid,
    title: page.title,
    history: page.extract || "",
    image: page.thumbnail?.source || "",
    articleUrl: page.fullurl || `https://en.wikipedia.org/wiki/${encodeURIComponent(page.title.replaceAll(" ", "_"))}`,
  }));
}

export default async function SearchPage({ searchParams }) {
  const query = String(searchParams?.q || "").trim().slice(0, 100);
  const fromImage = searchParams?.mode === "image";
  let results = [];
  let unavailable = false;

  if (query.length >= 2) {
    try {
      results = await searchWikipedia(query);
    } catch (error) {
      console.error("Wikipedia history search failed:", error.message);
      unavailable = true;
    }
  }

  return (
    <main className="museum-page">
      <div className="museum-page-shell">
        <a href="/" className="museum-back-link">← MuseumVerse</a>
        <header className="museum-search-header">
          <p className="museum-eyebrow">A world of stories</p>
          <h1 className="museum-page-title">Find an artifact’s history.</h1>
          <p className="museum-page-lede">Search monuments, artworks, and historic places to explore their stories.</p>
          <ArtifactSearchBar compact />
        </header>

        {query.length < 2 ? (
          <section className="museum-search-empty"><h2>What would you like to discover?</h2><p>Try a name such as Taj Mahal, Dancing Girl, or Rosetta Stone.</p></section>
        ) : unavailable ? (
          <section className="museum-search-empty"><h2>History search is temporarily unavailable.</h2><p>Please try again in a moment.</p></section>
        ) : results.length === 0 ? (
          <section className="museum-search-empty"><h2>No results for “{query}”</h2><p>Try another spelling or a broader artifact or monument name.</p></section>
        ) : (
          <section aria-labelledby="search-results-heading">
            <div className="museum-results-heading">
              <div>
                <p className="museum-eyebrow">{fromImage ? "Photo search results" : "Search results"}</p>
                <h2 id="search-results-heading">{fromImage ? "Possible matches for your photo" : `Stories for “${query}”`}</h2>
                {fromImage && <p className="mt-2 text-sm text-white/45">Image recognition searched for: “{query}”</p>}
              </div>
              <span>{results.length} {results.length === 1 ? "result" : "results"}</span>
            </div>
            <ul className="museum-results-grid">
              {results.map((result) => (
                <li className="museum-result-card" key={result.id}>
                  <div className="museum-result-image">
                    {result.image ? <img src={result.image} alt={result.title} /> : null}
                  </div>
                  <div className="museum-result-copy">
                    <h3>{result.title}</h3>
                    <p>{result.history || "A historical summary is not available for this result."}</p>
                    <a href={result.articleUrl} target="_blank" rel="noreferrer">Read source history ↗</a>
                  </div>
                </li>
              ))}
            </ul>
            <p className="museum-attribution">Article summaries and images are retrieved from Wikipedia. Content is available under the relevant Creative Commons license; follow the source link for attribution and full history.</p>
          </section>
        )}
      </div>
    </main>
  );
}
