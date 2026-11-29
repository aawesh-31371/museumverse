import mongoose from "mongoose";
import { notFound } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import Artifact from "@/models/Artifact";
import { sampleArtifacts } from "@/lib/sample-artifacts";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Exhibit Story | Pastora",
  description: "Explore the history behind a Pastora exhibit.",
};

export default async function ArtifactHistoryPage({ params }) {
  let artifact = sampleArtifacts.find((item) => item.id === params.id) || null;
  if (!artifact && mongoose.Types.ObjectId.isValid(params.id)) {
    try {
      await connectDB();
      artifact = await Artifact.findById(params.id).select("-hash").lean();
    } catch (error) {
      console.error("Artifact history could not load from MongoDB:", error.message);
    }
  }
  if (!artifact) notFound();

  return (
    <main className="pastora-history-page min-h-screen bg-[#101512] px-5 py-8 text-[#f2eadc] sm:px-8">
      <div className="mx-auto max-w-5xl">
        <article className="mt-8 overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.03]">
          {artifact.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={artifact.imageUrl}
              alt={artifact.name}
              className="max-h-[620px] w-full bg-black/30 object-contain"
            />
          )}

          <div className="mx-auto max-w-3xl px-6 py-10 sm:px-10 sm:py-14">
            <p className="pastora-eyebrow">Pastora field record · Exhibit story</p>
            <h1 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">{artifact.name}</h1>
            {artifact.period && (
              <p className="mt-3 text-sm uppercase tracking-wide text-white/50">{artifact.period}</p>
            )}
            <div className="mt-8 space-y-5 text-base leading-8 text-white/75">
              {(artifact.summary || "History for this exhibit will be added soon.")
                .split(/\n\s*\n/)
                .map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            </div>

            {artifact.audioUrl && (
              <section className="mt-9">
                <h2 className="font-serif text-2xl">Audio guide</h2>
                <audio className="mt-3 w-full" controls src={artifact.audioUrl}>Audio guide</audio>
              </section>
            )}
            {artifact.videoUrl && (
              <section className="mt-9">
                <h2 className="font-serif text-2xl">Watch</h2>
                <video className="mt-3 w-full rounded-2xl" controls playsInline src={artifact.videoUrl}>Exhibit video</video>
              </section>
            )}
            {artifact.modelUrl && (
              <a
                className="mt-8 inline-flex text-sm text-[#d98e6b] underline underline-offset-4"
                href={artifact.modelUrl}
                target="_blank"
                rel="noreferrer"
              >
                Open 3D reconstruction ↗
              </a>
            )}
            {artifact.url && (
              <a
                className="mt-8 inline-flex text-sm text-[#d98e6b] underline underline-offset-4"
                href={artifact.url}
                target="_blank"
                rel="noreferrer"
              >
                Read more ↗
              </a>
            )}
            {artifact.source === "api" && (
              <p className="mt-6 text-xs leading-5 text-white/40">
                Artwork information: <a className="underline underline-offset-4" href="https://www.artic.edu/" target="_blank" rel="noreferrer">Art Institute of Chicago</a> (CC BY 4.0). Image is from a public-domain record.
              </p>
            )}
            <div className="mt-12 border-t border-white/10 pt-6">
              <p className="text-[10px] uppercase tracking-[.22em] text-white/35">Keep following the thread</p>
              <a className="mt-3 inline-flex text-sm text-[#d98e6b]" href="/collections">Return to the collection <span className="ml-3">→</span></a>
            </div>
          </div>
        </article>
      </div>
    </main>
  );
}
