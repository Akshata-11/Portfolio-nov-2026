import type { Track } from "@/lib/resume-data";
import { tracks } from "@/lib/resume-data";
import Reveal from "@/components/Reveal";

// Deterministic lean angles so each cover looks hand-placed, not uniform.
const leans = [-4, 3, -2, 5, -3, 2];

function AlbumCard({ track, i }: { track: Track; i: number }) {
  return (
    <a
      href={`https://open.spotify.com/search/${encodeURIComponent(
        `${track.title} ${track.artist}`,
      )}`}
      rel="noreferrer"
      aria-label={`Open ${track.title} by ${track.artist} on Spotify`}
      className="group relative block h-28 w-28 shrink-0 sm:h-32 sm:w-32"
      style={{ transform: `rotate(${leans[i % leans.length]}deg)` }}
    >
      {/* The CD — peeks out above the cover. Always shown (and spinning) on
          mobile since there's no hover; on sm+ it stays tucked behind until hover.
          Position/opacity live on this outer div; rotation lives on the inner
          disc div so the two transforms don't clash. */}
      <div className="absolute left-1/2 top-0 z-0 h-[65%] w-[65%] -translate-x-1/2 -translate-y-[40%] opacity-100 transition-opacity duration-300 ease-out sm:h-[85%] sm:w-[85%] sm:-translate-y-[15%] sm:opacity-0 sm:group-hover:-translate-y-[55%] sm:group-hover:opacity-100">
        <div
          className="h-full w-full animate-spin rounded-full sm:[animation-play-state:paused] sm:group-hover:[animation-play-state:running]"
          style={{
            background:
              "repeating-radial-gradient(circle at center, #1a1a1a 0px, #1a1a1a 2px, #090909 2px, #090909 4px)",
            boxShadow: "0 6px 16px rgba(0,0,0,.4)",
            animationDuration: "4s",
          }}
        >
          <div
            className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full ring-2 ring-black/40 sm:h-10 sm:w-10"
            style={{ backgroundColor: track.color }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={track.art} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
          </div>
          <div className="absolute left-1/2 top-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f5f1e6] sm:h-1.5 sm:w-1.5" />
        </div>
      </div>

      {/* The album cover */}
      <div className="relative z-10 h-full w-full overflow-hidden rounded-md shadow-lg ring-1 ring-black/10 transition-transform duration-300 ease-out group-hover:-translate-y-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={track.art} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
        <span className="absolute bottom-1 left-1 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
          {track.genre}
        </span>
      </div>
    </a>
  );
}

export default function Music() {
  return (
    <section id="music" className="scroll-mt-24 px-6 py-20">
      <div className="mx-auto max-w-5xl">
        <Reveal>
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Music
          </h2>
          <p className="mt-3 max-w-2xl text-sm text-muted">
            What&apos;s usually playing while I code. Hover a cover, then click to
            open it in Spotify.
          </p>
        </Reveal>

        {/* Mobile: staggered two-column zigzag (odd items offset down).
            sm+: back to the original single scrollable row. */}
        <div className="no-scrollbar mt-14 overflow-x-visible pb-4 sm:mt-0 sm:overflow-x-auto sm:pt-16">
          <div className="mx-auto grid grid-cols-2 place-items-center gap-x-6 gap-y-14 sm:flex sm:w-fit sm:flex-nowrap sm:place-items-stretch sm:gap-6 sm:px-2">
            {tracks.map((track, i) => (
              <div
                key={track.title}
                className={`${i % 2 === 1 ? "mt-16" : ""} sm:mt-0`}
              >
                <AlbumCard track={track} i={i} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
