import Link from "next/link";

export const metadata = {
  title: "About Pastora — Stories across time",
  description: "Why Pastora exists and how its camera-led museum guide works.",
};

const principles = [
  { index: "01", title: "Begin with the thing", text: "A photograph, a silhouette, a worn surface: the object is the starting point, not the whole story." },
  { index: "02", title: "Make context welcoming", text: "Clear, readable histories make room for first questions and deeper reading alike." },
  { index: "03", title: "Follow the evidence", text: "When a record has a source, we point you toward it so you can continue the journey." },
];

export default function AboutPage() {
  return (
    <main className="pastora-page">
      <section className="pastora-about-hero">
        <p className="pastora-eyebrow">The idea behind Pastora</p>
        <h1>Every object has a life <em>before the glass.</em></h1>
        <p>Pastora is a camera-led museum guide for the moments when an exhibit catches your eye and you want to know more.</p>
        <div className="pastora-about-actions">
          <Link className="pastora-button-primary" href="/collections">Visit the collection <span>↗</span></Link>
          <Link className="pastora-button-quiet" href="/search">Search a story <span>→</span></Link>
        </div>
        <div className="pastora-about-index"><span>CURIOUS BY DESIGN</span><span>01 — 03</span></div>
      </section>

      <section className="pastora-about-intro">
        <p className="pastora-eyebrow">A museum in your pocket</p>
        <div>
          <h2>Not another wall of labels.</h2>
          <p>Pastora gives visitors a way to move from seeing to understanding. On a phone, the camera can track supported exhibit images. For other objects and places, search opens a wider history index. Each page is designed to give a useful first layer, then point outward to source material.</p>
        </div>
      </section>

      <section className="pastora-principles" aria-label="Pastora principles">
        {principles.map((item) => (
          <article key={item.index} className="pastora-principle-card">
            <span>{item.index}</span>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </article>
        ))}
      </section>

      <section id="how-it-works" className="pastora-method">
        <div className="pastora-method-heading">
          <p className="pastora-eyebrow">How it works</p>
          <h2>From a glance to a <em>thread worth following.</em></h2>
        </div>
        <ol>
          <li><span>01</span><div><h3>Point or choose</h3><p>Use the mobile camera guide for a supported exhibit, or take or upload an image from the home page.</p></div></li>
          <li><span>02</span><div><h3>Find a match</h3><p>Pastora checks the image against its registered exhibit records. A clear, front-facing image gives the tracker its best chance.</p></div></li>
          <li><span>03</span><div><h3>Stay with the story</h3><p>Open the exhibit page for its period, historical notes, available media, and links to read further.</p></div></li>
        </ol>
      </section>

      <section className="pastora-about-quote">
        <p>“The smallest details can open the longest histories.”</p>
        <span>PASTORA FIELD NOTE</span>
      </section>

      <section className="pastora-about-bottom">
        <div><p className="pastora-eyebrow">Keep looking</p><h2>There’s always more <em>to notice.</em></h2></div>
        <Link className="pastora-button-primary" href="/collections">Explore Pastora <span>↗</span></Link>
      </section>
    </main>
  );
}
