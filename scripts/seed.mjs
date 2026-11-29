// Usage: put photos in /public/artifacts and list them below, then run: npm run seed
import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import sharp from "sharp";

const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/museumverse";

const items = [
  {
    file: "dancing-girl-mohenjo-daro.jpg",
    name: "The Dancing Girl of Mohenjo-daro",
    period: "Indus Valley Civilization, c. 2500 BCE",
    summary: "Discovered in 1926 at Mohenjo-daro in present-day Pakistan, this bronze statue is about 4,500 years old. It depicts a young girl standing confidently, one hand on her hip and numerous bangles on her arm. Made using the lost-wax casting technique, it demonstrates the metalworking skill of the Indus Valley people. Today, the Dancing Girl is an important symbol of the artistic creativity, craftsmanship, and cultural life of one of the world's earliest urban civilizations.",
    url: "https://www.nationalmuseumindia.gov.in/en/collections/index/6",
    // Keep this index aligned with the image order in public/targets/exhibits.mind.
    arTargetIndex: 0,
  },
];

async function dHash(buf) {
  const { data } = await sharp(buf).rotate().grayscale().resize(9, 8, { fit: "fill" }).raw().toBuffer({ resolveWithObject: true });
  let bits = "";
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) bits += data[y * 9 + x] > data[y * 9 + x + 1] ? "1" : "0";
  return BigInt("0b" + bits).toString(16).padStart(16, "0");
}

await mongoose.connect(uri);
const col = mongoose.connection.collection("artifacts");

for (const { file, ...rest } of items) {
  const p = path.join("public", "artifacts", file);
  if (!fs.existsSync(p)) { console.log("skip (missing file):", p); continue; }
  const hash = await dHash(fs.readFileSync(p));
  await col.updateOne(
    { name: rest.name },
    { $set: { ...rest, hash, imageUrl: `/artifacts/${file}`, source: "seed", updatedAt: new Date() }, $setOnInsert: { createdAt: new Date() } },
    { upsert: true }
  );
  console.log("seeded:", rest.name);
}
await mongoose.disconnect();
