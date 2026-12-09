"use client";

import { useEffect, useRef, useState } from "react";
import CardDesign, { type CardLayout } from "./CardDesign";
import EmbedCode, { buildEmbedCode } from "./EmbedCode";

type ShareCardProps = {
  avatarUrl: string;
  profileUrl: string;
  username: string;
  rank: number;
  contributions: number;
  periodLabel: string;
  currentStreak?: number;
};

export default function ShareCard({ avatarUrl, profileUrl, username, rank, contributions, periodLabel, currentStreak }: ShareCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState<"story" | "square" | "embed">("story");
  const [layout, setLayout] = useState<CardLayout>("story");
  const [avatarDataUrl, setAvatarDataUrl] = useState<string | null>(null);
  const [embedCopied, setEmbedCopied] = useState(false);
  const cardRef = useRef<SVGSVGElement>(null);
  const embedCode = buildEmbedCode({ profileUrl, username, contributions, periodLabel, currentStreak });

  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;

    fetch(avatarUrl)
      .then((response) => {
        if (!response.ok) throw new Error("Avatar image could not be loaded");
        return response.blob();
      })
      .then((blob) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (!cancelled && typeof reader.result === "string") {
            setAvatarDataUrl(reader.result);
          }
        };
        reader.readAsDataURL(blob);
      })
      .catch(() => {
        if (!cancelled) setAvatarDataUrl(null);
      });
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => {
      cancelled = true;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [avatarUrl, isOpen]);

  function saveAsPng() {
    const svg = cardRef.current;
    if (!svg || !avatarDataUrl) return;

    const serializedSvg = new XMLSerializer().serializeToString(svg);
    const rankIconUrl = new URL("/img/rank-icon.png", window.location.href).href;
    const svgMarkup = serializedSvg.replaceAll('href="/img/rank-icon.png"', `href="${rankIconUrl}"`);
    const svgBlob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
    const imageUrl = URL.createObjectURL(svgBlob);
    const image = new window.Image();

    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = layout === "story" ? 1080 : 1200;
      canvas.height = layout === "story" ? 1920 : 1200;
      const context = canvas.getContext("2d");

      if (context) {
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((png) => {
          if (png) {
            const downloadUrl = URL.createObjectURL(png);
            const link = document.createElement("a");
            link.href = downloadUrl;
            link.download = `${username.replace(/[^a-z0-9-_]/gi, "-")}-${layout}-streak-card.png`;
            link.click();
            window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
          }
        }, "image/png");
      }

      URL.revokeObjectURL(imageUrl);
    };

    image.onerror = () => URL.revokeObjectURL(imageUrl);
    image.src = imageUrl;
  }

  async function copyEmbedCode() {
    try {
      await navigator.clipboard.writeText(embedCode);
      setEmbedCopied(true);
      window.setTimeout(() => setEmbedCopied(false), 1800);
    } catch {
      setEmbedCopied(false);
    }
  }

  return (
    <>
      <div className="shrink-0">
        <button
          type="button"
          aria-label={`Share ${username}'s streak card`}
          onClick={() => setIsOpen(true)}
          className="rounded-md p-1 text-neutral-500 transition-colors hover:bg-black/[0.06] hover:text-neutral-900"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-4" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 15V3m0 0L8 7m4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

      </div>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="share-card-title"
            className="flex h-[min(760px,calc(100dvh-2rem))] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-black/10 bg-[#f6f4ee] p-3 text-[#191919] shadow-2xl sm:p-4"
          >
            <div className="mb-3 flex shrink-0 items-center justify-between">
              <h2 id="share-card-title" className="text-sm font-semibold">
                {currentStreak === undefined
                  ? "Share your GitHub contribution streak"
                  : `Your current streak is ${currentStreak} ${currentStreak === 1 ? "day" : "days"}`}
              </h2>
              <button
                type="button"
                aria-label="Close share card"
                onClick={() => setIsOpen(false)}
                className="rounded-md p-1 text-neutral-500 hover:bg-black/5 hover:text-neutral-900"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5" xmlns="http://www.w3.org/2000/svg">
                  <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            <div className="mb-2 flex shrink-0 rounded-lg bg-black/[0.06] p-0.5" role="group" aria-label="Share format">
              {(["story", "square", "embed"] as const).map((format) => (
                <button
                  key={format}
                  type="button"
                  aria-pressed={view === format}
                  onClick={() => {
                    setView(format);
                    if (format !== "embed") setLayout(format);
                  }}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-1.5 py-1.5 text-[11px] font-semibold capitalize transition-colors ${view === format ? "bg-white shadow-sm" : "text-neutral-500 hover:text-neutral-900"}`}
                >
                  {format === "story" ? (
                    <svg aria-hidden="true" viewBox="0 0 20 24" fill="none" className="size-4 shrink-0" xmlns="http://www.w3.org/2000/svg">
                      <rect x="3" y="1" width="14" height="22" rx="2" stroke="currentColor" strokeWidth="1.5" />
                      <rect x="6" y="4" width="8" height="7" rx="1" fill="currentColor" fillOpacity="0.2" />
                      <path d="M6 14h8M6 17h8M6 20h5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                    </svg>
                  ) : format === "square" ? (
                    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-4 shrink-0" xmlns="http://www.w3.org/2000/svg">
                      <rect x="1.5" y="1.5" width="17" height="17" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
                      <rect x="4.5" y="4.5" width="11" height="5" rx="1" fill="currentColor" fillOpacity="0.2" />
                      <path d="M5 12h10M5 15h7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                    </svg>
                  ) : (
                    <span aria-hidden="true" className="font-mono text-[10px]">{"</>"}</span>
                  )}
                  <span>{format === "story" ? "Story" : format === "square" ? "Square" : "Embed"}</span>
                </button>
              ))}
            </div>
            <div className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto">
              {view === "embed" ? (
                <div className="w-full">
                  <EmbedCode code={embedCode} />
                </div>
              ) : (
                <div className={`relative isolate mx-auto w-full ${layout === "story" ? "max-w-[220px]" : "max-w-[340px]"}`}>
                  <div aria-hidden="true" className="absolute -inset-3 -z-10 rounded-2xl bg-cyan-400/20 blur-2xl" />
                  <CardDesign
                    ref={cardRef}
                    avatarUrl={avatarDataUrl ?? avatarUrl}
                    username={username}
                    rank={rank}
                    contributions={contributions}
                    currentStreak={currentStreak}
                    layout={layout}
                  />
                </div>
              )}
            </div>
            <div className="mt-2 flex h-8 shrink-0 justify-end">
              {view === "embed" ? (
                <button
                  type="button"
                  onClick={copyEmbedCode}
                  className="rounded-lg bg-neutral-950 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-neutral-800"
                >
                  {embedCopied ? "Copied" : "Copy embed code"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={saveAsPng}
                  disabled={!avatarDataUrl}
                  className="rounded-lg bg-neutral-950 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-neutral-800 disabled:cursor-wait disabled:opacity-50"
                >
                  Save as PNG
                </button>
              )}
            </div>
          </section>
        </div>
      )}
    </>
  );
}
