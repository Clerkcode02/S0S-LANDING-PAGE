"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface MobileStepCarouselProps<T> {
  items: readonly T[];
  label: string;
  renderItem: (item: T, index: number, active: boolean) => ReactNode;
  getItemKicker?: (item: T, index: number) => string;
  stepPrefix?: string;
  variant?: "dark" | "light";
  className?: string;
}

export function MobileStepCarousel<T>({
  items,
  label,
  renderItem,
  getItemKicker,
  stepPrefix = "Step",
  variant = "dark",
  className = "",
}: MobileStepCarouselProps<T>) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  // Mouse drag support for desktop responsive testing
  const isPointerDownRef = useRef(false);
  const pointerStartXRef = useRef(0);
  const pointerStartScrollRef = useRef(0);
  const hasDraggedRef = useRef(false);

  const isLight = variant === "light";

  // Scroll smoothly to a specific slide index
  const scrollToIndex = useCallback((index: number) => {
    const track = trackRef.current;
    const slide = slideRefs.current[index];
    if (!track || !slide) return;

    const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
    const targetLeft = slideCenter - track.clientWidth / 2;
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    track.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: reducedMotion ? "auto" : "smooth",
    });
    setActiveIndex(index);
  }, []);

  const handleNext = useCallback(() => {
    if (activeIndex < items.length - 1) {
      scrollToIndex(activeIndex + 1);
    }
  }, [activeIndex, items.length, scrollToIndex]);

  const handlePrev = useCallback(() => {
    if (activeIndex > 0) {
      scrollToIndex(activeIndex - 1);
    }
  }, [activeIndex, scrollToIndex]);

  // Sync activeIndex with scroll position (throttled with rAF)
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const containerCenter = track.scrollLeft + track.clientWidth / 2;
        let minDiff = Infinity;
        let closest = 0;

        slideRefs.current.forEach((slide, idx) => {
          if (!slide) return;
          const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
          const diff = Math.abs(containerCenter - slideCenter);
          if (diff < minDiff) {
            minDiff = diff;
            closest = idx;
          }
        });

        setActiveIndex((curr) => (curr === closest ? curr : closest));
      });
    };

    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      track.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [items.length]);

  // Pointer drag for mouse interactions (testing on desktop in mobile view)
  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    isPointerDownRef.current = true;
    hasDraggedRef.current = false;
    pointerStartXRef.current = e.clientX;
    const track = trackRef.current;
    if (!track) return;
    pointerStartScrollRef.current = track.scrollLeft;
    track.style.cursor = "grabbing";
    track.style.scrollSnapType = "none";
    try {
      track.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isPointerDownRef.current || e.pointerType !== "mouse") return;
    const dx = e.clientX - pointerStartXRef.current;
    if (Math.abs(dx) > 4) {
      hasDraggedRef.current = true;
      const track = trackRef.current;
      if (track) {
        track.scrollLeft = pointerStartScrollRef.current - dx;
      }
    }
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isPointerDownRef.current || e.pointerType !== "mouse") return;
    isPointerDownRef.current = false;
    const track = trackRef.current;
    if (track) {
      track.style.cursor = "";
      track.style.scrollSnapType = "x mandatory";
      try {
        track.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }

      if (hasDraggedRef.current) {
        // Snap smoothly to closest slide
        const containerCenter = track.scrollLeft + track.clientWidth / 2;
        let minDiff = Infinity;
        let closest = 0;
        slideRefs.current.forEach((slide, idx) => {
          if (!slide) return;
          const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
          const diff = Math.abs(containerCenter - slideCenter);
          if (diff < minDiff) {
            minDiff = diff;
            closest = idx;
          }
        });
        scrollToIndex(closest);
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      handlePrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      handleNext();
    }
  };

  const activeKicker = getItemKicker ? getItemKicker(items[activeIndex], activeIndex) : null;

  return (
    <div className={`w-full ${className}`}>
      {/* Top Header / Navigation Controls */}
      <div className="mb-4 flex items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={`inline-flex shrink-0 items-center px-3 py-1 rounded-full border text-xs font-semibold tracking-wider uppercase font-mono ${
              isLight
                ? "bg-black/[0.04] border-black/10 text-accent-strong"
                : "bg-white/[0.06] border-white/10 text-accent"
            }`}
          >
            {stepPrefix} {String(activeIndex + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
          </span>
          {activeKicker && (
            <span
              className={`truncate text-xs font-semibold uppercase tracking-wider ${
                isLight ? "text-muted-light" : "text-muted-dark"
              }`}
            >
              {activeKicker}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handlePrev}
            disabled={activeIndex === 0}
            aria-label="Previous step"
            className={`flex h-11 w-11 items-center justify-center rounded-full border transition-all active:scale-95 disabled:pointer-events-none disabled:opacity-25 ${
              isLight
                ? "border-black/10 bg-black/[0.03] text-text-dark hover:bg-black/[0.08]"
                : "border-white/10 bg-white/[0.04] text-text-light hover:bg-white/10"
            }`}
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            disabled={activeIndex === items.length - 1}
            aria-label="Next step"
            className={`flex h-11 w-11 items-center justify-center rounded-full border transition-all active:scale-95 disabled:pointer-events-none disabled:opacity-25 ${
              isLight
                ? "border-black/10 bg-black/[0.03] text-text-dark hover:bg-black/[0.08]"
                : "border-white/10 bg-white/[0.04] text-text-light hover:bg-white/10"
            }`}
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Swipe Track */}
      <div
        ref={trackRef}
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{
          paddingInline: "max(1.25rem, calc((100% - min(86vw, 420px)) / 2))",
        }}
        className={`mobile-swipe-track flex gap-4 overflow-x-auto py-2 overscroll-x-contain focus-visible:outline-none focus-visible:ring-2 ${
          isLight ? "focus-visible:ring-accent-strong" : "focus-visible:ring-accent"
        }`}
      >
        {items.map((item, index) => {
          const active = index === activeIndex;
          return (
            <div
              key={index}
              ref={(el) => {
                slideRefs.current[index] = el;
              }}
              role="group"
              aria-roledescription="slide"
              aria-label={`${stepPrefix} ${index + 1} of ${items.length}`}
              aria-current={active ? "step" : undefined}
              className="w-[86vw] max-w-[420px] shrink-0 snap-center transition-transform duration-300"
            >
              {renderItem(item, index, active)}
            </div>
          );
        })}
      </div>

      {/* Bottom Pagination Dots & Swipe Affordance */}
      <div className="mt-5 flex flex-col items-center justify-center gap-2">
        <nav aria-label={`${label} pagination`} className="flex items-center gap-1.5">
          {items.map((_, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={index}
                type="button"
                onClick={() => scrollToIndex(index)}
                aria-label={`Go to step ${index + 1}`}
                aria-current={isActive ? "step" : undefined}
                className="group flex h-11 w-9 items-center justify-center focus-visible:outline-none"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-300 ${
                    isActive
                      ? isLight
                        ? "w-7 bg-accent-strong"
                        : "w-7 bg-accent"
                      : isLight
                        ? "w-2 bg-black/20 group-hover:bg-black/40"
                        : "w-2 bg-white/20 group-hover:bg-white/40"
                  }`}
                />
              </button>
            );
          })}
        </nav>

        <p
          className={`flex items-center gap-1 text-[11px] font-medium tracking-[0.18em] uppercase ${
            isLight ? "text-muted-light/80" : "text-muted-dark/70"
          }`}
        >
          <span aria-hidden="true">‹</span>
          <span>Swipe to explore</span>
          <span aria-hidden="true">›</span>
        </p>
      </div>
    </div>
  );
}
