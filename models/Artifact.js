import mongoose from "mongoose";

const ArtifactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    period: String,
    summary: String,
    url: String,
    imageUrl: String,
    hash: { type: String, index: true }, // 64-bit perceptual hash, 16 hex chars
    source: { type: String, enum: ["seed", "api"], default: "seed" },
    externalId: { type: String, sparse: true, unique: true },
    arTargetIndex: { type: Number, min: 0, unique: true, sparse: true },
    audioUrl: String,
    videoUrl: String,
    modelUrl: String,
  },
  { timestamps: true }
);

export default mongoose.models.Artifact || mongoose.model("Artifact", ArtifactSchema);
