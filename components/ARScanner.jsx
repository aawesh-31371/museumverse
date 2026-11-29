"use client";

import { useEffect, useRef, useState } from "react";

const TARGETS_URL = "/targets/exhibits.mind";

export default function ARScanner() {
  const containerRef = useRef(null);
  const mindarRef = useRef(null);
  const [artifacts, setArtifacts] = useState([]);
  const [activeArtifact, setActiveArtifact] = useState(null);
  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("Loading supported exhibits…");
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/artifacts/targets")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not load exhibits.");
        return data.artifacts || [];
      })
      .then((items) => {
        if (cancelled) return;
        const valid = items.filter((item) => Number.isInteger(item.targetIndex) && item.targetIndex >= 0);
        setArtifacts(valid);
        if (valid.length) {
          setStatus("ready");
          setMessage("Point your camera at a supported exhibit image.");
        } else {
          setStatus("setup");
          setMessage("No AR exhibits are registered yet. Add target images and exhibit records to enable scanning.");
        }
      })
      .catch((error) => {
        if (cancelled) return;
        setStatus("error");
        setMessage(error.message);
      });

    return () => {
      cancelled = true;
      const mindar = mindarRef.current;
      if (mindar) {
        mindar.renderer.setAnimationLoop(null);
        mindar.stop();
        mindarRef.current = null;
      }
    };
  }, []);

  async function startScanner() {
    if (!containerRef.current || starting) return;
    if (!window.isSecureContext) {
      setStatus("error");
      setMessage("Camera access requires a secure HTTPS page. Open MuseumVerse through its HTTPS address.");
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus("error");
      setMessage("This browser does not support camera scanning. Try the latest Chrome or Safari, or upload a photo instead.");
      return;
    }
    setStarting(true);
    setActiveArtifact(null);
    setStatus("starting");
    setMessage("Starting camera…");

    try {
      const targetResponse = await fetch(TARGETS_URL, { method: "HEAD", cache: "no-store" });
      if (!targetResponse.ok) {
        throw new Error("AR targets are not installed yet. Follow the setup steps below to compile your exhibit images.");
      }

      const [{ MindARThree }, THREE] = await Promise.all([
        import(/* webpackIgnore: true */ "/vendor/mindar-image-three.prod.js"),
        import(/* webpackIgnore: true */ "/vendor/three.module.js"),
      ]);
      const mindar = new MindARThree({
        container: containerRef.current,
        imageTargetSrc: TARGETS_URL,
        maxTrack: 1,
      });
      mindarRef.current = mindar;

      for (const artifact of artifacts) {
        const anchor = mindar.addAnchor(artifact.targetIndex);
        const labelCanvas = document.createElement("canvas");
        labelCanvas.width = 1024;
        labelCanvas.height = 256;
        const context = labelCanvas.getContext("2d");
        context.fillStyle = "rgba(15, 12, 9, 0.88)";
        if (typeof context.roundRect === "function") {
          context.roundRect(8, 8, 1008, 240, 48);
        } else {
          context.rect(8, 8, 1008, 240);
        }
        context.fill();
        context.strokeStyle = "#d9ad6f";
        context.lineWidth = 8;
        context.stroke();
        context.fillStyle = "#f4ede0";
        context.font = "bold 54px Georgia, serif";
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.fillText(artifact.name, 512, 128, 940);

        const texture = new THREE.CanvasTexture(labelCanvas);
        const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
        const label = new THREE.Sprite(material);
        label.scale.set(0.9, 0.225, 1);
        label.position.set(0, 0.38, 0.02);
        anchor.group.add(label);
        anchor.onTargetFound = () => {
          setActiveArtifact(artifact);
          setStatus("found");
          setMessage("Exhibit recognized");
        };
        anchor.onTargetLost = () => {
          setActiveArtifact((current) => current?.targetIndex === artifact.targetIndex ? null : current);
          setStatus("scanning");
          setMessage("Keep the exhibit image in view…");
        };
      }

      mindar.renderer.setAnimationLoop(() => {
        mindar.renderer.render(mindar.scene, mindar.camera);
      });
      await mindar.start();
      setStatus("scanning");
      setMessage("Point your camera at a supported exhibit image.");
    } catch (error) {
      const mindar = mindarRef.current;
      if (mindar) {
        mindar.renderer.setAnimationLoop(null);
        mindar.stop();
        mindarRef.current = null;
      }
      setStatus("error");
      const cameraMessages = {
        NotAllowedError: "Camera permission was denied. Allow camera access for this site in your browser settings, then try again.",
        PermissionDeniedError: "Camera permission was denied. Allow camera access for this site in your browser settings, then try again.",
        NotFoundError: "No camera was found on this device.",
        NotReadableError: "The camera is busy or unavailable. Close other apps using it, then try again.",
        OverconstrainedError: "The requested camera is unavailable. Try another browser or use photo upload.",
      };
      setMessage(cameraMessages[error.name] || error.message || "Could not start the camera. Check site camera permission and try again.");
    } finally {
      setStarting(false);
    }
  }

  function stopScanner() {
    const mindar = mindarRef.current;
    if (mindar) {
      mindar.renderer.setAnimationLoop(null);
      mindar.stop();
      mindarRef.current = null;
    }
    if (containerRef.current) containerRef.current.innerHTML = "";
    setActiveArtifact(null);
    setStatus("ready");
    setMessage("Camera stopped.");
  }

  return (
    <main className="min-h-screen bg-[#0b0a08] text-[#f4ede0]">
      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 md:hidden">
        <a href="/" className="text-sm text-[#d9ad6f] hover:text-[#edc992]">← MuseumVerse</a>
        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(300px,0.8fr)]">
          <section>
            <p className="text-xs uppercase tracking-[0.3em] text-[#d9ad6f]">Camera image tracking</p>
            <h1 className="mt-3 font-serif text-4xl">Scan an exhibit</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/60">
              Allow camera access, then aim at an exhibit image registered with MuseumVerse.
              When it is recognized, its story and media appear here.
            </p>

            <div className="relative mt-6 aspect-[4/5] overflow-hidden rounded-3xl border border-white/10 bg-black sm:aspect-video lg:aspect-[4/5]">
              <div ref={containerRef} className="absolute inset-0 [&>video]:h-full [&>video]:w-full [&>video]:object-cover [&>canvas]:absolute [&>canvas]:inset-0 [&>canvas]:h-full [&>canvas]:w-full" />
              {status !== "scanning" && status !== "found" && (
                <div className="absolute inset-0 grid place-items-center bg-[#11100d]/80 p-8 text-center">
                  <p className="max-w-md text-sm leading-6 text-white/70">{message}</p>
                </div>
              )}
              {(status === "scanning" || status === "found") && (
                <div className="pointer-events-none absolute inset-x-8 top-1/2 h-40 -translate-y-1/2 rounded-2xl border border-[#d9ad6f]/80 shadow-[0_0_0_999px_rgba(0,0,0,0.16)]" />
              )}
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              <button
                onClick={startScanner}
                disabled={starting || status === "scanning" || status === "found" || !artifacts.length}
                className="rounded-full bg-[#d9ad6f] px-6 py-3 text-sm font-semibold text-[#17120c] disabled:opacity-40"
              >
                {starting ? "Starting camera…" : "Start camera"}
              </button>
              {(status === "scanning" || status === "found") && (
                <button onClick={stopScanner} className="rounded-full border border-white/20 px-6 py-3 text-sm text-white/75">
                  Stop camera
                </button>
              )}
              <span className="self-center text-sm text-white/45">{message}</span>
            </div>
          </section>

          <aside className="space-y-5">
            {activeArtifact ? (
              <article className="overflow-hidden rounded-3xl border border-[#d9ad6f]/30 bg-white/[0.04]">
                {activeArtifact.imageUrl && <img src={activeArtifact.imageUrl} alt={activeArtifact.name} className="max-h-64 w-full object-cover" />}
                <div className="p-6">
                  <p className="text-xs uppercase tracking-[0.25em] text-[#d9ad6f]">Exhibit recognized</p>
                  <h2 className="mt-3 font-serif text-3xl">{activeArtifact.name}</h2>
                  {activeArtifact.period && <p className="mt-2 text-sm text-white/50">{activeArtifact.period}</p>}
                  <p className="mt-5 text-sm leading-7 text-white/75">{activeArtifact.summary || "Historical information will be added soon."}</p>
                  {activeArtifact.audioUrl && <audio className="mt-5 w-full" controls src={activeArtifact.audioUrl}>Audio guide</audio>}
                  {activeArtifact.videoUrl && <video className="mt-5 w-full rounded-xl" controls playsInline src={activeArtifact.videoUrl}>Exhibit video</video>}
                  {activeArtifact.modelUrl && <a className="mt-5 inline-block text-sm text-[#d9ad6f] underline underline-offset-4" href={activeArtifact.modelUrl} target="_blank" rel="noreferrer">Open 3D reconstruction ↗</a>}
                  {activeArtifact.url && <a className="mt-5 inline-block text-sm text-[#d9ad6f] underline underline-offset-4" href={activeArtifact.url} target="_blank" rel="noreferrer">Read more ↗</a>}
                </div>
              </article>
            ) : (
              <article className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
                <p className="text-xs uppercase tracking-[0.25em] text-[#d9ad6f]">How to scan</p>
                <h2 className="mt-3 font-serif text-2xl">Supported exhibits</h2>
                {artifacts.length ? (
                  <ul className="mt-5 space-y-3">
                    {artifacts.map((artifact) => (
                      <li key={artifact.targetIndex} className="flex items-baseline justify-between gap-3 border-b border-white/10 pb-3 text-sm">
                        <span>{artifact.name}</span><span className="text-xs text-white/35">Target {artifact.targetIndex + 1}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-sm leading-6 text-white/55">Add an exhibit image target and a matching database record before scanning can start.</p>
                )}
              </article>
            )}

            <article className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
              <p className="text-xs uppercase tracking-[0.25em] text-[#d9ad6f]">Setup for your exhibits</p>
              <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-6 text-white/60">
                <li>Compile the target image so the camera can track the supported exhibit.</li>
                <li>Target order must match each record&apos;s <code>arTargetIndex</code>, starting at 0.</li>
                <li>Exhibit history is loaded from MongoDB when the camera finds its target.</li>
                <li>Open this page over HTTPS on a phone and allow camera access.</li>
              </ol>
              <a className="mt-5 inline-block text-sm text-[#d9ad6f] underline underline-offset-4" href="/ar/compile">Prepare the Dancing Girl target locally →</a>
            </article>
          </aside>
        </div>
      </div>
      <div className="hidden min-h-screen place-items-center px-8 text-center md:grid">
        <div className="max-w-lg rounded-3xl border border-white/10 bg-white/[0.03] p-10">
          <p className="text-xs uppercase tracking-[0.3em] text-[#d9ad6f]">Photo upload</p>
          <h1 className="mt-4 font-serif text-3xl">Upload an exhibit photo</h1>
          <p className="mt-4 text-sm leading-6 text-white/60">
            Camera scanning is available on mobile. On desktop, upload a photo to find its saved exhibit history.
          </p>
          <a href="/#scan" className="mt-7 inline-flex rounded-full bg-[#d9ad6f] px-6 py-3 text-sm font-semibold text-[#17120c]">
            Go to photo upload
          </a>
        </div>
      </div>
    </main>
  );
}
