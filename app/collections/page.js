import CollectionGallery from "@/components/CollectionGallery";
import { connectDB } from "@/lib/mongodb";
import Artifact from "@/models/Artifact";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Collections | MuseumVerse",
  description: "Browse supported MuseumVerse exhibits and their histories.",
};

export default async function CollectionsPage() {
  let exhibits = [];
  let unavailable = false;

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
    unavailable = true;
  }

  return <CollectionGallery exhibits={exhibits} unavailable={unavailable} />;
}
