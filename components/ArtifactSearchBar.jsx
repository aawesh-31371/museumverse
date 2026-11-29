export default function ArtifactSearchBar({ compact = false }) {
  return (
    <form action="/search" method="get" className={`museum-search ${compact ? "museum-search-compact" : ""}`}>
      <svg aria-hidden="true" viewBox="0 0 24 24" className="museum-search-icon" fill="none" stroke="currentColor" strokeWidth="1.7">
        <circle cx="10.8" cy="10.8" r="6.8" />
        <path d="m16 16 4.2 4.2" />
      </svg>
      <label className="sr-only" htmlFor={compact ? "collection-artifact-search" : "home-artifact-search"}>
        Search artifacts and monuments
      </label>
      <input
        id={compact ? "collection-artifact-search" : "home-artifact-search"}
        name="q"
        type="search"
        minLength={2}
        maxLength={100}
        required
        placeholder="Search an artifact or monument, like Taj Mahal"
        className="museum-search-input"
      />
      <button className="museum-search-button" type="submit">Search history</button>
    </form>
  );
}
