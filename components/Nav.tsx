"use client";

import { useEffect, useState } from "react";
import { sections } from "@/lib/resume-data";
import LocalTime from "@/components/LocalTime";
export default function Nav() {
  const [active, setActive] = useState(sections[0].id);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;

      const match = sections.find((s) => s.shortcut === e.key.toLowerCase());
      if (match) {
        document.getElementById(match.id)?.scrollIntoView({ behavior: "smooth" });
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-20% 0px -70% 0px", threshold: [0, 0.25, 0.5, 0.75, 1] },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    // Small hysteresis (on at 24px, off below 8px) so hovering right at the
    // threshold can't make the header flicker between states.
    function onScroll() {
      const y = window.scrollY;
      setScrolled((prev) => (prev ? y > 8 : y > 24));
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <a
        href="#about"
        aria-label="Akshata Kawale"
        className="fixed right-4 top-4 z-50 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-foreground text-xs font-semibold text-background shadow-md sm:right-6"
      >
        AK
      </a>

      {/* Fixed-height wrapper: the pill drops down with a transform rather than
          a margin, so the header never changes the page's layout height. */}
      <header className="sticky top-0 z-40 hidden h-14 px-5 md:block">
        <div
          className={`mx-auto transition-[max-width,transform,background-color,box-shadow,border-radius,backdrop-filter] duration-[900ms] ease-[cubic-bezier(0.65,0,0.35,1)] ${
            scrolled
              ? "max-w-3xl translate-y-3 rounded-2xl bg-background/60 shadow-md backdrop-blur-lg"
              : "max-w-5xl translate-y-0 rounded-none bg-transparent"
          }`}
        >
          <nav className="relative mx-auto h-14 px-6" aria-label="Primary">
            <div
              className={`absolute top-1/2 hidden -translate-y-1/2 items-center gap-1 transition-[left,transform] duration-[900ms] ease-[cubic-bezier(0.65,0,0.35,1)] md:flex ${
                scrolled ? "left-1/2 -translate-x-1/2" : "left-0 translate-x-0"
              }`}
            >
              {sections.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  aria-current={active === s.id ? "true" : undefined}
                  className={`group flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm transition-colors hover:bg-foreground/5 hover:text-foreground ${
                    active === s.id ? "bg-foreground/5 text-foreground" : "text-muted"
                  }`}
                >
                  {s.label}
                  <span
                    className={`rounded border px-1 text-[10px] transition-colors group-hover:border-foreground/20 ${
                      active === s.id
                        ? "border-foreground/20 text-muted"
                        : "border-border text-muted"
                    }`}
                  >
                    {s.shortcut}
                  </span>
                </a>
              ))}
            </div>

            <span
              aria-hidden={scrolled}
              className={`absolute right-0 top-1/2 hidden -translate-y-1/2 text-xs text-muted transition-opacity duration-[600ms] md:block ${
                scrolled ? "pointer-events-none opacity-0" : "opacity-100"
              }`}
            >
              <LocalTime />
            </span>
          </nav>
        </div>
      </header>
    </>
  );
}
