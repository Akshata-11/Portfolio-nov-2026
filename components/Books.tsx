"use client";

import { useEffect, useState } from "react";
import { bookCoverUrl, books, type Book } from "@/lib/resume-data";
import { playPageFlip } from "@/lib/pageFlipSound";

// Deterministic pseudo-random height/width variance so spines look hand-placed,
// not uniform. Each returns a clamp() so spines are small enough to all fit in
// one mobile view without scrolling, and grow to their original desktop size
// as the viewport widens — real layout sizing, not a visual-only transform.
function spineHeight(i: number) {
  const variants: [number, number][] = [
    [150, 224],
    [158, 236],
    [145, 216],
    [161, 240],
    [153, 228],
    [156, 232],
    [147, 220],
    [164, 244],
    [151, 226],
  ];
  const [min, max] = variants[i % variants.length];
  return `clamp(${min}px, 30vw, ${max}px)`;
}

function spineWidth(i: number) {
  const variants: [number, number][] = [
    [29, 44],
    [26, 40],
    [32, 48],
    [28, 42],
    [30, 46],
    [26, 40],
    [29, 44],
    [28, 42],
    [32, 48],
  ];
  const [min, max] = variants[i % variants.length];
  return `clamp(${min}px, 7vw, ${max}px)`;
}

// The cover-art thumbnail's height scales with spine width (2:3 aspect
// ratio), so the text region below it must scale too — a fixed offset
// left almost no room for text at the small end of the spine's own
// clamp() range, clipping the start of the title.
function spineTextTop(i: number) {
  const [minW, maxW] = [
    [29, 44],
    [26, 40],
    [32, 48],
    [28, 42],
    [30, 46],
    [26, 40],
    [29, 44],
    [28, 42],
    [32, 48],
  ][i % 9];
  const coverTop = 6; // top-1.5
  const inset = 8; // inset-x-1 (4px) on each side
  const gap = 6;
  const minTop = Math.round(coverTop + (minW - inset) * 1.5 + gap);
  const maxTop = Math.round(coverTop + (maxW - inset) * 1.5 + gap);
  return `clamp(${minTop}px, 20vw, ${maxTop}px)`;
}

// Vertical spine text has limited height to work with — truncate long
// titles so they never overflow past the spine, rather than clipping mid-word.
function spineTitle(title: string, maxLen = 24) {
  return title.length > maxLen ? `${title.slice(0, maxLen - 1).trimEnd()}…` : title;
}

// Fine fractal-noise grain, like woven cloth binding — blended over the
// spine color rather than a geometric crosshatch pattern.
const CLOTH_GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

const PULL_OUT_MS = 320;

export default function Books() {
  const [selected, setSelected] = useState<Book | null>(null);
  const [open, setOpen] = useState(false);
  const [pullingOut, setPullingOut] = useState<string | null>(null);

  function handleSpineClick(book: Book) {
    if (pullingOut) return;
    setPullingOut(book.title);
    setTimeout(() => {
      setPullingOut(null);
      openBook(book);
    }, PULL_OUT_MS);
  }

  function openBook(book: Book) {
    setSelected(book);
    setOpen(false);
    playPageFlip();
    // Let the closed cover paint first, then flip it open on the next frame.
    requestAnimationFrame(() => requestAnimationFrame(() => setOpen(true)));
  }

  function close() {
    setOpen(false);
    playPageFlip();
    setTimeout(() => setSelected(null), 1100);
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && selected) close();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected]);

  return (
    <section id="books" className="scroll-mt-24 px-6 py-20">
      <div className="mx-auto max-w-5xl">
        <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Books
        </h2>
        <p className="mt-3 max-w-2xl text-sm text-muted">
          A few books that shaped how I think about building things. Click one to
          open it.
        </p>

        <div className="no-scrollbar mt-10 overflow-hidden pb-8 pt-6">
          <div className="mx-auto w-fit px-3">
            <div className="flex flex-nowrap items-end gap-[3px]">
              {books.map((book, i) => {
                const pulling = pullingOut === book.title;
                return (
              <button
                key={book.title}
                type="button"
                onClick={() => handleSpineClick(book)}
                aria-label={`Open ${book.title} by ${book.author}`}
                className={`group relative shrink-0 cursor-pointer rounded-t-[2px] sm:hover:-translate-y-3 sm:focus-visible:-translate-y-3 ${
                  pulling ? "z-10 sm:-translate-y-24 sm:scale-105" : ""
                }`}
                style={{
                  height: spineHeight(i),
                  width: spineWidth(i),
                  // Tailwind v4 compiles translate-*/scale-* to the standalone
                  // `translate`/`scale` properties, so they must be listed here.
                  transition: `translate ${pulling ? PULL_OUT_MS : 200}ms cubic-bezier(0.22, 1, 0.36, 1), scale ${pulling ? PULL_OUT_MS : 200}ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow ${pulling ? PULL_OUT_MS : 200}ms ease-out`,
                  backgroundImage: [
                    CLOTH_GRAIN,
                    "linear-gradient(90deg, rgba(255,255,255,.3) 0%, rgba(255,255,255,.06) 10%, transparent 18%, transparent 82%, rgba(0,0,0,.25) 94%, rgba(0,0,0,.4) 100%)",
                  ].join(", "),
                  backgroundBlendMode: "overlay, normal",
                  backgroundColor: book.color,
                  boxShadow: pulling
                    ? "1px 0 0 rgba(0,0,0,.08), -1px 0 0 rgba(255,255,255,.15) inset, 0 20px 30px rgba(0,0,0,.35)"
                    : "1px 0 0 rgba(0,0,0,.08), -1px 0 0 rgba(255,255,255,.15) inset, 0 6px 10px rgba(0,0,0,.15)",
                }}
              >
                {/* Small cover-art label near the top, like a real spine sticker */}
                <span
                  className="absolute inset-x-1 top-1.5 overflow-hidden rounded-[1px] shadow-sm ring-1 ring-black/20"
                  style={{ aspectRatio: "2 / 3" }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={bookCoverUrl(book, "M")}
                    alt=""
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </span>
                <span className="pointer-events-none absolute inset-x-1 bottom-2 h-px bg-black/20" />
                <span
                  className={`absolute inset-x-0 bottom-2 flex items-center justify-center overflow-hidden whitespace-nowrap px-1 font-semibold tracking-wide text-white/95 [writing-mode:vertical-rl] ${
                    book.title.length > 18 ? "text-[9px]" : "text-[11px]"
                  }`}
                  style={{ top: spineTextTop(i), transform: "rotate(180deg)" }}
                  title={book.title}
                >
                  {spineTitle(book.title)}
                </span>
              </button>
                );
              })}
            </div>

            <div className="relative">
              <div
                className="h-4 w-[calc(100%+1.5rem)] -translate-x-3 rounded-[2px]"
                style={{
                  background: "linear-gradient(180deg, #a9754a 0%, #7a4e2a 55%, #5c3a1f 100%)",
                  boxShadow: "0 6px 12px rgba(0,0,0,.25)",
                }}
              />
              <div
                className="absolute left-0 top-full h-6 w-4"
                style={{
                  background: "linear-gradient(135deg, #7a4e2a, #5c3a1f)",
                  clipPath: "polygon(0 0, 100% 0, 0 100%)",
                }}
              />
              <div
                className="absolute right-0 top-full h-6 w-4"
                style={{
                  background: "linear-gradient(225deg, #7a4e2a, #5c3a1f)",
                  clipPath: "polygon(100% 0, 100% 100%, 0 0)",
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-[60] grid place-items-center overflow-hidden bg-black/60 p-4 backdrop-blur-sm animate-[fade-in_280ms_ease-out]"
          onClick={close}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
            onClick={(e) => e.stopPropagation()}
            className="relative h-[min(280px,70vh)] w-[min(220px,70vw)] animate-[scale-in_320ms_cubic-bezier(0.22,1,0.36,1)] [perspective:1800px] sm:h-[380px] sm:w-[300px]"
          >
            {/* Page-edge sliver — gives the closed/open book visible thickness */}
            <div
              className="absolute inset-y-1 -right-1.5 w-3 rounded-r-sm"
              style={{
                background:
                  "repeating-linear-gradient(180deg, #ece2c8 0px, #ece2c8 2px, #d9cba3 2px, #d9cba3 3px)",
                boxShadow: "inset -2px 0 3px rgba(0,0,0,.2)",
              }}
            />

            {/* The page — always underneath, this is what you're "reading" */}
            <div className="absolute inset-0 flex flex-col rounded-r-sm bg-[#f7f1e3] p-5 shadow-[inset_0_0_30px_rgba(0,0,0,0.08)] sm:p-8">
              <div className="no-scrollbar flex-1 overflow-y-auto">
                <h3 className="text-center font-serif text-lg font-bold text-[#2a2117] sm:text-2xl">
                  {selected.title}
                </h3>
                <p className="mt-1 text-center font-serif text-xs italic text-[#6b5d47] sm:text-sm">
                  {selected.author}
                </p>
                <p className="mt-4 font-serif text-[13px] leading-relaxed text-[#3a3226] sm:mt-6 sm:text-[15px]">
                  {selected.summary}
                </p>
              </div>
              <p className="mt-4 text-center font-serif text-xs text-[#9c8f78]">
                — 1 —
              </p>
            </div>

            {/* The cover — hinged on the left, flips open to reveal the page */}
            <div
              className="absolute inset-0 origin-left rounded-r-sm shadow-2xl transition-transform duration-[1100ms] ease-[cubic-bezier(0.65,0,0.35,1)] [transform-style:preserve-3d] [will-change:transform]"
              style={{ transform: open ? "rotateY(-135deg)" : "rotateY(0deg)" }}
            >
              <div
                className="absolute inset-0 overflow-hidden rounded-r-sm [backface-visibility:hidden] [transform:translateZ(0)] [will-change:transform]"
                style={{
                  backgroundColor: selected.color,
                  boxShadow:
                    "inset 10px 0 16px -8px rgba(0,0,0,.65), inset 0 0 0 1px rgba(0,0,0,.15)",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={bookCoverUrl(selected)}
                  alt={`${selected.title} cover`}
                  className="h-full w-full object-contain"
                />
                <div className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-black/25" />
              </div>
              <div
                className="absolute inset-0 rounded-r-sm bg-[#efe6d2] shadow-[inset_0_0_20px_rgba(0,0,0,0.1)] [backface-visibility:hidden] [transform:rotateY(180deg)_translateZ(0)] [will-change:transform]"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
