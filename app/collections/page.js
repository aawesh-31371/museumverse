import CollectionGallery from "@/components/CollectionGallery";
import { connectDB } from "@/lib/mongodb";
import Artifact from "@/models/Artifact";
import { sampleArtifacts } from "@/lib/sample-artifacts";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "The Collection | Pastora",
  description: "Browse Pastora exhibit stories and historical records.",
};

export default async function CollectionsPage() {
  let exhibits = [];
  let databaseUnavailable = false;

  if (process.env.MONGODB_URI) {
    try {
      await connectDB();
      const records = await Artifact.find({}, "name period summary imageUrl")
        .sort({ name: 1 })
        .lean();
      exhibits = records.map((record) => ({
        id: String(record._id),
        name: record.name,
        period: record.period || "",
        summary: record.summary || "",
        imageUrl: record.imageUrl || "",
      }));
    } catch (error) {
      console.error("Collection page could not load exhibits:", error.message);
      databaseUnavailable = true;
    }
  }
  if (!exhibits.length) {
    databaseUnavailable = true;
    exhibits = sampleArtifacts;
  }

  return <CollectionGallery exhibits={exhibits} databaseUnavailable={databaseUnavailable} />;
}
