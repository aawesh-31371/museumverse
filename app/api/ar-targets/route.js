import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request) {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Target compilation is only available in local development." }, { status: 404 });
  }

  const host = request.headers.get("host") || "";
  if (!/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)) {
    return NextResponse.json({ error: "Save the target from this computer's localhost address." }, { status: 403 });
  }

  const length = Number(request.headers.get("content-length") || 0);
  if (length > 15 * 1024 * 1024) {
    return NextResponse.json({ error: "The compiled target is too large." }, { status: 413 });
  }

  const target = Buffer.from(await request.arrayBuffer());
  if (!target.length || target.length > 15 * 1024 * 1024) {
    return NextResponse.json({ error: "The compiled target is empty or too large." }, { status: 400 });
  }

  const directory = path.join(process.cwd(), "public", "targets");
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, "exhibits.mind"), target);
  return NextResponse.json({ saved: true });
}
