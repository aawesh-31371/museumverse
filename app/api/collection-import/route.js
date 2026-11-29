import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Artifact from "@/models/Artifact";
import { dHash } from "@/lib/hash";

export const runtime = "nodejs";

const API = "https://api.artic.edu/api/v1";
const FIELDS = "id,title,artist_title,date_display,description,image_id,is_public_domain,main_reference_number";

export async function GET(request) {
  const q = new URL(request.url).searchParams.get("q")?.trim();
  if (!q || q.length < 2 || q.length > 100) {
    return NextResponse.json({ error: "Enter an artifact name (2–100 characters)." }, { status: 400 });
  }
  try {
    const url = new URL(`${API}/artworks/search`);
    url.searchParams.set("q", q);
    url.searchParams.set("limit", "12");
    url.searchParams.set("fields", FIELDS);
    url.searchParams.set("query[term][is_public_domain]", "true");
    const response = await fetch(url, { headers: { "AIC-User-Agent": "MuseumVerse (artifact collection)" }, signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error("The museum collection API is unavailable.");
    const payload = await response.json();
    let databaseAvailable = true;
    let records = [];
    try {
      await connectDB();
      records = await Artifact.find({ externalId: { $in: (payload.data || []).map((item) => `artic:${item.id}`) } }, "externalId").lean();
    } catch (error) {
      databaseAvailable = false;
      console.error("Museum search is available, but imported status needs MongoDB:", error.message);
    }
    const imported = new Set(records.map((item) => item.externalId));
    return NextResponse.json({ databaseAvailable, results: (payload.data || []).filter((item) => item.image_id).map((item) => ({
      id: item.id,
      name: item.title,
      artist: item.artist_title || "",
      period: item.date_display || "",
      summary: (item.description || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(),
      imageUrl: `https://www.artic.edu/iiif/2/${item.image_id}/full/843,/0/default.jpg`,
      imported: imported.has(`artic:${item.id}`),
    })) });
  } catch (error) {
    console.error("Museum artwork search failed:", error.message);
    return NextResponse.json({ error: "Could not search the museum collection right now." }, { status: 502 });
  }
}

export async function POST(request) {
  try {
    const { id } = await request.json();
    if (!Number.isSafeInteger(Number(id)) || Number(id) <= 0) return NextResponse.json({ error: "Invalid artwork ID." }, { status: 400 });
    const response = await fetch(`${API}/artworks/${Number(id)}?fields=${encodeURIComponent(FIELDS)}`, { headers: { "AIC-User-Agent": "MuseumVerse (artifact collection)" }, signal: AbortSignal.timeout(10000) });
    if (!response.ok) return NextResponse.json({ error: "Artwork could not be loaded." }, { status: 404 });
    const { data: item } = await response.json();
    if (!item?.is_public_domain || !item.image_id) return NextResponse.json({ error: "Only public-domain artworks with an image can be imported." }, { status: 400 });
    const externalId = `artic:${item.id}`;
    await connectDB();
    const existing = await Artifact.findOne({ externalId }).lean();
    if (existing) return NextResponse.json({ id: String(existing._id), alreadyImported: true });

    const imageUrl = `https://www.artic.edu/iiif/2/${item.image_id}/full/843,/0/default.jpg`;
    const imageResponse = await fetch(imageUrl, { signal: AbortSignal.timeout(15000) });
    if (!imageResponse.ok) return NextResponse.json({ error: "Artwork image could not be loaded." }, { status: 502 });
    const bytes = Buffer.from(await imageResponse.arrayBuffer());
    if (!bytes.length || bytes.length > 10 * 1024 * 1024) return NextResponse.json({ error: "Artwork image is too large to import." }, { status: 413 });

    const artifact = await Artifact.create({
      name: item.title,
      period: item.date_display || "",
      summary: (item.description || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(),
      url: `https://www.artic.edu/artworks/${item.id}`,
      imageUrl,
      hash: await dHash(bytes),
      source: "api",
      externalId,
    });
    return NextResponse.json({ id: String(artifact._id) }, { status: 201 });
  } catch (error) {
    console.error("Museum artwork import failed:", error.message);
    return NextResponse.json({ error: "Could not import this artwork. Check that MongoDB is running." }, { status: 503 });
  }
}
