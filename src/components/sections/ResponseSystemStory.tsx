"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { MobileStepCarousel } from "@/components/ui/MobileStepCarousel";

export type ResponseStep = {
  readonly id: string;
  readonly step: number;
  readonly shortLabel: string;
  readonly title: string;
  readonly description: string;
  readonly details: readonly string[];
  readonly image: string;
  readonly alt: string;
  readonly imageAvailable: boolean;
};

const EnlargedImage = dynamic(() => import("./ResponseImageDialog"));

interface ResponseSystemStoryProps {
  steps: readonly ResponseStep[];
  backgroundImage: string | null;
}

function EnlargeImageButton({ step, onEnlarge }: { step: ResponseStep; onEnlarge: (step: ResponseStep) => void }) {
  return (
    <button
      type="button"
      data-enlarge-step={step.id}
      aria-label={`Enlarge image: ${step.title}`}
      aria-haspopup="dialog"
      onClick={() => onEnlarge(step)}
      className="absolute inset-0 z-20 cursor-zoom-in rounded-[inherit] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-accent"
    />
  );
}

function StepVisual({ step, active, onEnlarge }: { step: ResponseStep; active: boolean; onEnlarge: (step: ResponseStep) => void }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div
      className="response-story-visual"
      data-loaded={loaded ? "true" : "false"}
      data-active={active ? "true" : "false"}
    >
      <div className="response-story-placeholder" aria-hidden={loaded}>
        <span className="response-story-placeholder-mark">{String(step.step).padStart(2, "0")}</span>
        <div>
          <p>Process image placeholder</p>
          <span>{step.image.split("/").at(-1)}</span>
        </div>
      </div>
      {step.imageAvailable ? (
        <Image
          src={step.image}
          alt={step.alt}
          fill
          sizes="(min-width: 1280px) 58vw, (min-width: 1024px) 54vw, 100vw"
          className="response-story-image"
          onLoad={() => setLoaded(true)}
          onError={() => setLoaded(false)}
        />
      ) : null}
      {loaded && active ? <EnlargeImageButton step={step} onEnlarge={onEnlarge} /> : null}
      <span className="response-story-image-label">
        {loaded ? "Response system view" : "Illustrative placeholder"}
      </span>
    </div>
  );
}

function ResponseSystemMobileCard({
  step,
  active,
  total,
  onEnlarge,
}: {
  step: ResponseStep;
  active: boolean;
  total: number;
  onEnlarge: (step: ResponseStep) => void;
}) {
  const [loaded, setLoaded] = useState(false);

  return (
    <article
      className={`flex h-full flex-col overflow-hidden rounded-2xl border bg-ink-raised transition-all duration-300 ${
        active
          ? "border-accent/40 shadow-[0_12px_36px_-10px_rgba(217,54,66,0.2)]"
          : "border-white/10 opacity-75"
      }`}
    >
      {/* Visual Header */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-ink/80 border-b border-white/10">
        <div
          className="absolute inset-0 flex items-end justify-between p-4 bg-gradient-to-t from-ink/90 via-ink/30 to-transparent"
          aria-hidden={loaded}
        >
          <span className="font-display text-4xl font-bold text-accent">
            {String(step.step).padStart(2, "0")}
          </span>
          <span className="text-xs text-muted-dark font-medium">
            {step.shortLabel}
          </span>
        </div>

        {step.imageAvailable ? (
          <Image
            src={step.image}
            alt={step.alt}
            fill
            sizes="(max-width: 768px) 90vw, 420px"
            className={`object-cover transition-opacity duration-300 ${
              loaded ? "opacity-100" : "opacity-0"
            }`}
            onLoad={() => setLoaded(true)}
            onError={() => setLoaded(false)}
          />
        ) : null}

        {loaded ? <EnlargeImageButton step={step} onEnlarge={onEnlarge} /> : null}

        <span className="absolute left-3 top-3 z-10 rounded-full border border-white/15 bg-ink/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-dark backdrop-blur-sm">
          {loaded ? "Response system view" : "Illustrative placeholder"}
        </span>
      </div>

      {/* Copy Content */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              {step.shortLabel}
            </span>
            <span className="text-xs font-mono text-muted-dark">
              {String(step.step).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </span>
          </div>
          <h3 className="mt-2 text-lg font-bold text-text-light leading-snug">
            {step.title}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-dark">
            {step.description}
          </p>
        </div>

        {step.details && step.details.length > 0 && (
          <ul
            className="mt-4 flex flex-wrap gap-1.5 pt-3 border-t border-white/5"
            aria-label={`${step.title} details`}
          >
            {step.details.map((detail) => (
              <li
                key={detail}
                className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-text-light"
              >
                {detail}
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}

export function ResponseSystemStory({ steps, backgroundImage }: ResponseSystemStoryProps) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [enlargedStep, setEnlargedStep] = useState<ResponseStep | null>(null);
  const mobilePointerRef = useRef<{ step: ResponseStep; x: number; y: number } | null>(null);
  const closeImage = useCallback(() => setEnlargedStep(null), []);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    const desktop = window.matchMedia("(min-width: 1024px)");
    let frame = 0;

    const update = () => {
      frame = 0;
      if (!desktop.matches) return;

      const bounds = scene.getBoundingClientRect();
      const scrollable = Math.max(1, bounds.height - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -bounds.top / scrollable));
      const nextIndex = Math.min(steps.length - 1, Math.round(progress * (steps.length - 1)));
      setActiveIndex((current) => (current === nextIndex ? current : nextIndex));
    };

    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate, { passive: true });
    desktop.addEventListener("change", requestUpdate);

    return () => {
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
      desktop.removeEventListener("change", requestUpdate);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [steps.length]);

  const goToStep = useCallback(
    (index: number) => {
      const scene = sceneRef.current;
      if (!scene) return;

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const sceneTop = window.scrollY + scene.getBoundingClientRect().top;
      const scrollable = Math.max(0, scene.offsetHeight - window.innerHeight);
      const target = sceneTop + (scrollable * index) / Math.max(1, steps.length - 1);
      window.scrollTo({ top: target, behavior: reducedMotion ? "auto" : "smooth" });
      setActiveIndex(index);
    },
    [steps.length],
  );

  return (
    <>
      {/* Mobile view (< 1024px): Swipe gesture carousel instead of vertical scroll */}
      <div
        className="pb-16 lg:hidden"
        onPointerDownCapture={(event) => {
          // The carousel captures mouse pointers for dragging. Remember the image
          // so a stationary mouse click still works without changing swipe behavior.
          const button = (event.target as Element).closest<HTMLButtonElement>("[data-enlarge-step]");
          const step = steps.find((item) => item.id === button?.dataset.enlargeStep);
          mobilePointerRef.current = event.pointerType === "mouse" && step
            ? { step, x: event.clientX, y: event.clientY }
            : null;
        }}
        onPointerUpCapture={(event) => {
          const pointer = mobilePointerRef.current;
          mobilePointerRef.current = null;
          if (pointer && Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) <= 4) {
            setEnlargedStep(pointer.step);
          }
        }}
        onPointerCancelCapture={() => { mobilePointerRef.current = null; }}
      >
        <MobileStepCarousel
          items={steps}
          label="Response workflow steps"
          getItemKicker={(step) => step.shortLabel}
          renderItem={(step, _index, active) => (
            <ResponseSystemMobileCard
              step={step}
              active={active}
              total={steps.length}
              onEnlarge={setEnlargedStep}
            />
          )}
        />
      </div>

      {/* Desktop view (>= 1024px): Scroll-driven sticky scene */}
      <div className="hidden lg:block">
        <div
          ref={sceneRef}
          className="response-story-scene"
          style={{ "--response-step-count": steps.length } as CSSProperties}
        >
          <div className="response-story-sticky">
            <div
              className="response-story-backdrop"
              aria-hidden="true"
            >
              {backgroundImage ? (
                <Image src={backgroundImage} alt="" fill sizes="100vw" className="object-cover" />
              ) : null}
            </div>
            <div className="response-story-grid" aria-hidden="true" />

            <div className="response-story-shell">
              <div className="response-story-steps">
                {steps.map((step, index) => {
                  const active = activeIndex === index;
                  return (
                    <article
                      key={step.id}
                      className="response-story-step"
                      data-active={active ? "true" : "false"}
                    >
                      <StepVisual step={step} active={active} onEnlarge={setEnlargedStep} />
                      <div className="response-story-copy" data-active={active ? "true" : "false"}>
                        <div className="response-story-step-row">
                          <span className="response-story-step-number">
                            {String(step.step).padStart(2, "0")}
                          </span>
                          <span className="response-story-step-total">/ {String(steps.length).padStart(2, "0")}</span>
                        </div>
                        <p className="response-story-kicker">{step.shortLabel}</p>
                        <h3>{step.title}</h3>
                        <p className="response-story-description">{step.description}</p>
                        <ul aria-label={`${step.title} details`}>
                          {step.details.map((detail) => (
                            <li key={detail}>{detail}</li>
                          ))}
                        </ul>
                      </div>
                    </article>
                  );
                })}
              </div>

              <nav className="response-story-progress" aria-label="Response workflow steps">
                <div className="response-story-progress-heading">
                  <span>Workflow</span>
                  <span aria-live="polite">
                    {String(activeIndex + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}
                  </span>
                </div>
                <ol>
                  {steps.map((step, index) => (
                    <li key={step.id}>
                      <button
                        type="button"
                        onClick={() => goToStep(index)}
                        aria-label={`Go to step ${step.step}: ${step.shortLabel}`}
                        aria-current={activeIndex === index ? "step" : undefined}
                      >
                        <span>{String(step.step).padStart(2, "0")}</span>
                        <span>{step.shortLabel}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </nav>
            </div>
          </div>
        </div>
      </div>
      {enlargedStep ? <EnlargedImage step={enlargedStep} onClose={closeImage} /> : null}
    </>
  );
}
