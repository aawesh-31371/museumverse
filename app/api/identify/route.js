import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Artifact from "@/models/Artifact";
import { dHash, hamming } from "@/lib/hash";

export const runtime = "nodejs";

const THRESHOLD = Number(process.env.MATCH_THRESHOLD || 10);

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get("image");
    if (!file || typeof file === "string") {
      return NextResponse.json({ error: "No image received." }, { status: 400 });
    }
    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "Please upload an image file." }, { status: 415 });
    }
    if (file.size > 8 * 1024 * 1024) {
      return NextResponse.json({ error: "Image must be under 8 MB." }, { status: 413 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const hash = await dHash(buffer);

    await connectDB();
    const all = await Artifact.find(
      { hash: { $type: "string" } },
      "name period summary url imageUrl hash"
    ).lean();
    let best = null;
    for (const artifact of all) {
      const distance = hamming(hash, artifact.hash);
      if (!best || distance < best.distance) best = { artifact, distance };
    }

    if (!best || best.distance > THRESHOLD) {
      return NextResponse.json(
        {
          error: "No supported exhibit matched this photo. Try a clear image of an exhibit in the MuseumVerse collection.",
        },
        { status: 404 }
      );
    }

    const { artifact, distance } = best;

    return NextResponse.json({
      id: String(artifact._id),
      source: "database",
      confidence: Math.round((1 - distance / 64) * 100),
      name: artifact.name,
      period: artifact.period || "",
      summary: artifact.summary || "",
      url: artifact.url || "",
      imageUrl: artifact.imageUrl || "",
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: e.message || "Something went wrong." },
      { status: 500 }
    );
  }
}
