"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import ArtifactSearchBar from "@/components/ArtifactSearchBar";

const HERO_IMAGE = "/hero.jpeg";

let imageCaptionerPromise;

function loadImageCaptioner() {
  imageCaptionerPromise ||= import(
    /* webpackIgnore: true */
    "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/+esm"
  ).then(({ pipeline }) => pipeline(
    "image-to-text",
    "Xenova/vit-gpt2-image-captioning",
    { dtype: "q8" }
  )).catch((error) => {
    imageCaptionerPromise = null;
    throw error;
  });
  return imageCaptionerPromise;
}

async function prepareImage(file) {
  if (file.size <= 1_200_000 || typeof createImageBitmap !== "function") return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1280 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext("2d", { alpha: false });
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.78));
    if (!blob) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, ".jpg"), { type: "image/jpeg" });
  } catch {
    return file;
  }
}

async function captionUploadedImage(file) {
  const captioner = await loadImageCaptioner();
  const captions = await captioner(file, { max_new_tokens: 40 });
  return captions?.[0]?.generated_text?.trim() || "";
}

const navLinks = [
  { label: "How It Works", href: "#how" },
  { label: "Scan", href: "#scan" },
  { label: "Collections", href: "/collections" },
  { label: "About", href: "#about" },
];

export default function Hero() {
  const router = useRouter();
  const inputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [fileName, setFileName] = useState("");
  const [dragging, setDragging] = useState(false);
  const [fileError, setFileError] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | error
  const [apiError, setApiError] = useState("");
  const [fallbackQuery, setFallbackQuery] = useState("");

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function handleFile(file) {
    if (!file) return;
    setFileError("");

    if (!file.type.startsWith("image/")) {
      setFileError("Please choose an image file (JPG, PNG or WebP).");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setFileError("Image must be under 8 MB.");
      return;
    }

    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
    setFileName(file.name);
    setFallbackQuery("");
    setApiError("");
    setStatus("idle");

    // Start loading the fallback model while the visitor reviews their photo.
    // The model promise is shared with the recognition action below.
    if (typeof window !== "undefined") {
      const warmModel = () => { void loadImageCaptioner().catch(() => {}); };
      if (window.requestIdleCallback) {
        window.requestIdleCallback(warmModel, { timeout: 1500 });
      } else {
        window.setTimeout(warmModel, 250);
      }
    }
  }

  function removeImage() {
    setSelectedFile(null);
    setPreview(null);
    setFileName("");
    setFileError("");
    setApiError("");
    setFallbackQuery("");
    setStatus("idle");
    if (inputRef.current) inputRef.current.value = "";
    if (cameraInputRef.current) cameraInputRef.current.value = "";
  }

  async function identify() {
    const file = selectedFile || inputRef.current?.files?.[0];
    if (!file) return;
    setStatus("loading");
    setApiError("");

    try {
      const recognitionFile = await prepareImage(file);
      const body = new FormData();
      body.append("image", recognitionFile);
      const res = await fetch("/api/identify", { method: "POST", body });
      const data = await res.json();
      if (!res.ok && res.status === 404) {
        setStatus("captioning");
        setApiError("This photo is not in the supported exhibit set. Recognizing it on your device… The first use may take a little longer while the free model downloads.");
        try {
          const caption = await captionUploadedImage(recognitionFile);
          if (caption) {
            router.push(`/search?q=${encodeURIComponent(caption)}&mode=image`);
            return;
          }
        } catch (captionError) {
          console.error("On-device image captioning failed:", captionError);
        }
        setApiError("We couldn't identify this photo automatically. Enter the artifact or monument name to find its history.");
        setStatus("unmatched");
        return;
      }
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      if (!data.id) throw new Error("The matched exhibit did not include a history page.");
      router.push(`/artifacts/${encodeURIComponent(data.id)}`);
    } catch (e) {
      setApiError(e.message);
      setStatus("error");
    }
  }

  function searchFallback(event) {
    event.preventDefault();
    const name = fallbackQuery.trim();
    if (name.length >= 2) router.push(`/search?q=${encodeURIComponent(name)}`);
  }

  return (
    <section id="scan" className="relative min-h-screen overflow-hidden">
      {/* Background image */}
      <Image
        src={HERO_IMAGE}
        alt="Grand museum interior with golden lighting"
        fill
        priority
        className="object-cover"
      />

      {/* Overlays */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-[#0b0a08]" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-black/40" />

      {/* Nav */}
      <nav className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-6 md:px-12">
        <a href="#" className="font-serif text-2xl tracking-wide text-[#f4ede0]">
          Museum<span className="text-[#d9ad6f]">Verse</span>
        </a>
        <ul className="hidden gap-8 md:flex">
          {navLinks.map((l) => (
            <li key={l.label}>
              <a
                href={l.href}
                className="text-sm text-[#f4ede0]/70 transition hover:text-[#d9ad6f]"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="relative z-10 mx-auto max-w-7xl px-6 md:px-12">
        <ArtifactSearchBar />
      </div>

      {/* Hero content — split layout */}
      <div className="relative z-10 mx-auto flex max-w-7xl flex-col gap-12 px-6 pb-32 pt-16 md:px-12 lg:flex-row lg:items-center lg:gap-16 lg:pt-24">
        {/* Left — headline + text */}
        <div className="flex-1">
          <p className="text-xs uppercase tracking-[0.35em] text-[#d9ad6f]">
            Your journey into history begins here
          </p>

          <h1 className="mt-6 font-serif text-5xl font-medium leading-[1.08] md:text-6xl lg:text-7xl">
            Scan, Discover,{" "}
            <span className="italic text-[#d9ad6f]">Experience.</span>
          </h1>

          <p className="mt-6 max-w-lg text-lg leading-relaxed text-[#f4ede0]/70">
            Scan a supported exhibit or upload its photo to reveal the history
            saved in the MuseumVerse collection.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <a
              href="#how"
              className="rounded-full border border-[#d9ad6f]/50 px-7 py-3 text-sm font-medium text-[#d9ad6f] transition hover:bg-[#d9ad6f]/10"
            >
              See How It Works
            </a>
            <a
              href="#collections"
              className="rounded-full border border-[#f4ede0]/20 px-7 py-3 text-sm text-[#f4ede0]/70 transition hover:bg-white/5"
            >
              Browse Collections
            </a>
          </div>
        </div>

        {/* Right — upload card */}
        <div className="w-full max-w-md lg:w-[420px]">
          <div
            className={`relative overflow-hidden rounded-2xl border backdrop-blur-md transition-all ${
              dragging
                ? "border-[#d9ad6f] bg-[#d9ad6f]/15"
                : "border-white/15 bg-white/[0.06] hover:border-white/25"
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="sr-only"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />

            {/* Drop / preview zone */}
            <div
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                handleFile(e.dataTransfer.files[0]);
              }}
              className="flex min-h-[260px] flex-col items-center justify-center"
            >
              {preview ? (
                <div className="relative h-[260px] w-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={preview}
                    alt="Your uploaded photo"
                    className="h-full w-full object-contain p-4"
                  />
                </div>
              ) : (
                <div className="px-8 py-10 text-center">
                  <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-[#d9ad6f]/30 bg-[#d9ad6f]/10 text-[#d9ad6f]">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                      <path d="M12 16V4m-5 5 5-5 5 5" />
                      <path d="M4 16v4h16v-4" />
                    </svg>
                  </div>
                  <p className="font-serif text-xl text-[#f4ede0]">
                    Drop a supported exhibit photo here
                  </p>
                  <p className="mt-2 text-sm text-white/40">
                    Choose an option below to take a photo or select one from your device.
                  </p>
                  <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className="mt-6 hidden rounded-full bg-[#d9ad6f] px-7 py-2.5 text-sm font-medium text-[#17120c] transition hover:bg-[#edc992] md:inline-flex"
                  >
                    Upload Photo
                  </button>
                  <p className="mt-5 text-[11px] tracking-wide text-white/30">
                    JPG · PNG · WEBP · MAX 8 MB
                  </p>
                </div>
              )}
            </div>

            {/* File info bar */}
            {preview && (
              <div className="flex items-center justify-between border-t border-white/10 bg-black/40 px-5 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm text-[#f4ede0]">{fileName}</p>
                  <p className="text-xs text-white/40">Ready to find its collection record</p>
                </div>
                <button
                  type="button"
                  onClick={removeImage}
                  className="ml-4 shrink-0 text-xs text-[#d9ad6f] transition hover:text-white"
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 md:hidden">
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="rounded-full bg-[#d9ad6f] px-4 py-3 text-sm font-semibold text-[#17120c] transition hover:bg-[#edc992]"
            >
              {preview ? "Take another photo" : "Take Photo"}
            </button>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="rounded-full border border-[#d9ad6f]/50 px-4 py-3 text-sm font-medium text-[#d9ad6f] transition hover:bg-[#d9ad6f]/10"
            >
              {preview ? "Choose another" : "Choose from Gallery"}
            </button>
          </div>

          {fileError && (
            <p className="mt-3 text-sm text-red-400">{fileError}</p>
          )}

          <button
            disabled={!preview || status === "loading" || status === "captioning"}
            onClick={identify}
            className="mt-4 w-full rounded-full bg-[#d9ad6f] py-3.5 text-sm font-semibold text-[#17120c] transition hover:bg-[#edc992] disabled:cursor-not-allowed disabled:opacity-30"
          >
            {status === "loading" || status === "captioning" ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.4 0 0 5.4 0 12h4z" />
                </svg>
                {status === "captioning" ? "Recognizing photo…" : "Finding exhibit history…"}
              </span>
            ) : (
              "Show exhibit history →"
            )}
          </button>

          {/* Result / Error */}
          {(status === "error" || status === "unmatched") && apiError && (
            <div className={`mt-4 rounded-xl border px-5 py-4 ${status === "unmatched" ? "border-[#d9ad6f]/30 bg-[#d9ad6f]/[0.07]" : "border-red-500/30 bg-red-500/10"}`}>
              <p className={`text-sm ${status === "unmatched" ? "text-[#e7d2af]" : "text-red-200"}`}>{apiError}</p>
              {status === "unmatched" && (
                <form onSubmit={searchFallback} className="mt-4 flex gap-2">
                  <label className="sr-only" htmlFor="uploaded-image-name">Artifact or monument name</label>
                  <input
                    id="uploaded-image-name"
                    value={fallbackQuery}
                    onChange={(event) => setFallbackQuery(event.target.value)}
                    placeholder="e.g. Taj Mahal"
                    minLength={2}
                    maxLength={100}
                    required
                    className="min-w-0 flex-1 rounded-lg border border-white/15 bg-black/30 px-3 py-2.5 text-sm text-white outline-none placeholder:text-white/35 focus:border-[#d9ad6f]/60"
                  />
                  <button type="submit" className="shrink-0 rounded-lg bg-[#d9ad6f] px-4 py-2.5 text-sm font-semibold text-[#17120c] transition hover:bg-[#edc992]">Find history</button>
                </form>
              )}
            </div>
          )}

        </div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#0b0a08] to-transparent" />
    </section>
  );
}
