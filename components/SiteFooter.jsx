import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="pastora-footer">
      <div className="pastora-footer-main">
        <div className="pastora-footer-intro">
          <Link href="/" className="pastora-wordmark">
            <span className="pastora-mark" aria-hidden="true"><i /><i /><i /></span>
            <span>pastora<span className="pastora-wordmark-period">.</span></span>
          </Link>
          <p>Time leaves traces. We help you follow them.</p>
        </div>
        <div className="pastora-footer-col">
          <span>Discover</span>
          <Link href="/collections">The collection</Link>
          <Link href="/search">Search a story</Link>
          <Link href="/ar">Camera guide</Link>
        </div>
        <div className="pastora-footer-col">
          <span>Pastora</span>
          <Link href="/about">About the project</Link>
          <Link href="/about#how-it-works">How it works</Link>
        </div>
      </div>
      <div className="pastora-footer-bottom">
        <p>PASTORA · STORIES ACROSS TIME</p>
        <p>© {new Date().getFullYear()} Pastora. Made for the curious.</p>
      </div>
    </footer>
  );
}
