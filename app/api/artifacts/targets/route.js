import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Artifact from "@/models/Artifact";
import { sampleArtifacts } from "@/lib/sample-artifacts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();
    const artifacts = await Artifact.find(
      { arTargetIndex: { $type: "number" } },
      "name period summary url imageUrl audioUrl videoUrl modelUrl arTargetIndex"
    )
      .sort({ arTargetIndex: 1 })
      .lean();

    return NextResponse.json({
      artifacts: artifacts.map((artifact) => ({
        targetIndex: artifact.arTargetIndex,
        name: artifact.name,
        period: artifact.period || "",
        summary: artifact.summary || "",
        url: artifact.url || "",
        imageUrl: artifact.imageUrl || "",
        audioUrl: artifact.audioUrl || "",
        videoUrl: artifact.videoUrl || "",
        modelUrl: artifact.modelUrl || "",
      })),
    });
  } catch (error) {
    console.error("AR exhibit lookup failed:", error.message);
    return NextResponse.json({ artifacts: sampleArtifacts.filter((item) => Number.isInteger(item.arTargetIndex)).map((item) => ({
      targetIndex: item.arTargetIndex,
      name: item.name,
      period: item.period,
      summary: item.summary,
      url: item.url,
      imageUrl: item.imageUrl,
      audioUrl: "",
      videoUrl: "",
      modelUrl: "",
    })) });
  }
}
