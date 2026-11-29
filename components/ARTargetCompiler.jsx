"use client";

import { useEffect, useRef, useState } from "react";

const IMAGE_PATH = "/artifacts/dancing-girl-mohenjo-daro.jpg";

export default function ARTargetCompiler() {
  const compilerRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("Loading the free image-target compiler…");

  useEffect(() => {
    let cancelled = false;
    import(/* webpackIgnore: true */ "/vendor/mindar-image.prod.js")
      .then((mindar) => {
        if (cancelled) return;
        compilerRef.current = mindar.Compiler;
        setReady(true);
        setMessage("Compiler ready. This image will be processed on this device.");
      })
      .catch(() => setMessage("The local image-target compiler could not load. Refresh and try again."));
    return () => { cancelled = true; };
  }, []);

  async function compileTarget() {
    if (!ready || busy) return;
    setBusy(true);
    setProgress(0);
    setMessage("Preparing the Dancing Girl image…");

    try {
      const Compiler = compilerRef.current;
      if (!Compiler) throw new Error("The MindAR compiler did not load. Refresh and try again.");

      const image = new window.Image();
      image.src = IMAGE_PATH;
      await image.decode();

      const compiler = new Compiler();
      await compiler.compileImageTargets([image], (value) => {
        const percent = Math.round(value);
        setProgress(percent);
        setMessage(`Compiling target image… ${percent}%`);
      });

      const data = await compiler.exportData();
      const response = await fetch("/api/ar-targets", {
        method: "POST",
        headers: { "Content-Type": "application/octet-stream" },
        body: data,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not save the compiled target.");

      setProgress(100);
      setMessage("Target compiled and saved. The Dancing Girl is ready to scan.");
    } catch (error) {
      setMessage(error.message || "Target compilation failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#0b0a08] px-5 py-10 text-[#f4ede0] sm:px-8">
      <div className="mx-auto max-w-3xl">
        <a href="/ar" className="text-sm text-[#d9ad6f] hover:text-[#edc992]">← Back to AR scanner</a>
        <p className="mt-10 text-xs uppercase tracking-[0.3em] text-[#d9ad6f]">Local target setup</p>
        <h1 className="mt-3 font-serif text-4xl">Prepare the Dancing Girl image</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-white/65">
          MindAR analyzes the exhibit image in this browser and saves the compiled tracking data to this development project.
          The photo itself is not uploaded to the compiler service.
        </p>

        <div className="mt-8 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03]">
          <img src={IMAGE_PATH} alt="The Dancing Girl of Mohenjo-daro exhibit photo" className="max-h-[560px] w-full object-contain" />
          <div className="border-t border-white/10 p-6">
            <p className="font-serif text-xl">Target 1 · The Dancing Girl of Mohenjo-daro</p>
            <p className="mt-2 text-sm text-white/45">This order matches arTargetIndex 0 in the exhibit record.</p>
            <button
              onClick={compileTarget}
              disabled={!ready || busy}
              className="mt-6 rounded-full bg-[#d9ad6f] px-6 py-3 text-sm font-semibold text-[#17120c] disabled:cursor-wait disabled:opacity-40"
            >
              {busy ? "Compiling…" : "Compile and save target"}
            </button>
            <p aria-live="polite" className="mt-4 text-sm text-white/65">{message}</p>
            {busy && <progress className="mt-3 h-1.5 w-full accent-[#d9ad6f]" max="100" value={progress} />}
          </div>
        </div>
      </div>
    </main>
  );
}
