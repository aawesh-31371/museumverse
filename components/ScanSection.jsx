import Link from "next/link";

const lenses = [
  { tag: "THE OBJECT", title: "Materials keep their own memories.", text: "A small figure can tell us about the hands that shaped it, the tools they used, and the world they knew." },
  { tag: "THE PLACE", title: "Cities are made of many times.", text: "Monuments and historic sites carry layers of ambition, craft, ceremony, and change." },
  { tag: "THE PEOPLE", title: "History has more than one voice.", text: "Pastora invites you to ask who made an object, who used it, and whose stories still need to be heard." },
];

export default function ScanSection() {
  return (
    <section className="pastora-lenses">
      <div className="pastora-lenses-top">
        <div>
          <p className="pastora-eyebrow">A wider field of view</p>
          <h2>History is all around us. <em>Look again.</em></h2>
        </div>
        <p>Start with one detail and let it lead somewhere unexpected. Pastora brings objects, places, and people into focus through the stories around them.</p>
      </div>
      <div className="pastora-lenses-grid">
        {lenses.map((item, index) => (
          <article key={item.tag} className={`pastora-lens-card pastora-lens-card-${index + 1}`}>
            <span>{item.tag}</span>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
            <b aria-hidden="true">0{index + 1}</b>
          </article>
        ))}
      </div>
      <Link href="/about" className="pastora-text-link">Meet Pastora <span>↗</span></Link>
    </section>
  );
}
