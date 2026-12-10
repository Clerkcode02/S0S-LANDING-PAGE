"use client";

import { useState, useEffect, useCallback, useId, useRef, type RefObject } from "react";
import Image from "next/image";
import { ArrowDown, BellRing, Clock3, MapPin, Pointer, X } from "lucide-react";
import { byId } from "@/config/screenshots";
import { PhoneFrame } from "@/components/device/PhoneFrame";
import { Container } from "@/components/ui/Container";
import { sosSimulation } from "@/content/sosSimulation";
import { useSosSimulation } from "@/lib/motion/useSosSimulation";

const RESPONSE_SYSTEM_IMAGE = "/images/response-system/response-system.webp";
// Center of the existing red incident pin in the 1642 × 958 map image.
const MAP_INCIDENT_PIN = { x: 1016, y: 370, imageWidth: 1642, imageHeight: 958 };

function DemoIncidentMapOverlay({ targetRef, showRoute }: { targetRef: RefObject<HTMLImageElement | null>; showRoute: boolean }) {
  const arrowId = useId();
  const overlayRef = useRef<HTMLDivElement>(null);
  const [geometry, setGeometry] = useState<{ width: number; height: number; x: number; y: number } | null>(null);

  useEffect(() => {
    const overlay = overlayRef.current;
    const target = targetRef.current;
    if (!overlay || !target) return;

    const measure = () => {
      const bounds = overlay.getBoundingClientRect();
      const image = target.getBoundingClientRect();
      if (!bounds.width || !bounds.height || !image.width || !image.height) return;
      // Match the image's centered object-cover crop, including the mobile preview.
      const scale = Math.max(image.width / MAP_INCIDENT_PIN.imageWidth, image.height / MAP_INCIDENT_PIN.imageHeight);
      const next = {
        width: bounds.width,
        height: bounds.height,
        x: image.left - bounds.left + (image.width - MAP_INCIDENT_PIN.imageWidth * scale) / 2 + MAP_INCIDENT_PIN.x * scale,
        y: image.top - bounds.top + (image.height - MAP_INCIDENT_PIN.imageHeight * scale) / 2 + MAP_INCIDENT_PIN.y * scale,
      };
      setGeometry((previous) =>
        previous && Object.entries(next).every(([key, value]) => previous[key as keyof typeof next] === value)
          ? previous
          : next,
      );
    };
    const observer = new ResizeObserver(measure);
    observer.observe(overlay);
    observer.observe(target);
    window.addEventListener("resize", measure);
    const frame = requestAnimationFrame(measure);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [targetRef]);

  const startX = geometry ? geometry.width * 0.85 : 0;
  const startY = geometry ? geometry.height * 0.18 : 0;
  const bendX = geometry ? (startX + geometry.x) / 2 : 0;
  const route = geometry
    ? `M ${startX} ${startY} L ${bendX} ${startY} L ${bendX} ${geometry.y} L ${geometry.x} ${geometry.y}`
    : "";

  return (
    <div ref={overlayRef} className="pointer-events-none absolute inset-0">
      {geometry && showRoute && (
      <svg
        viewBox={`0 0 ${geometry.width} ${geometry.height}`}
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full overflow-hidden"
        role="img"
        aria-label="Simulated directions from Unit 104 to the reported incident"
      >
        <defs>
          <marker id={arrowId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 Z" fill="currentColor" />
          </marker>
        </defs>
        <path d={route} fill="none" stroke="white" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        <path d={route} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-blue-600" />
        <path d={`M ${bendX} ${startY} L ${bendX} ${(startY + geometry.y) / 2}`} fill="none" stroke="currentColor" strokeWidth="2" markerEnd={`url(#${arrowId})`} className="text-white" />
        <circle cx={startX} cy={startY} r="4" fill="currentColor" stroke="white" strokeWidth="2" className="text-blue-600" />
      </svg>
      )}
      {geometry && (
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: startX, top: startY }}
        >
          <span className="hero-report-map-pin">
            <MapPin aria-hidden="true" size={17} strokeWidth={2.2} />
          </span>
        </div>
      )}
      {showRoute && <span className="absolute right-3 top-3 rounded-full border border-white/20 bg-ink/95 px-2.5 py-1 text-[0.62rem] font-semibold leading-snug text-white shadow-lg">
        Simulated route · Unit #104
      </span>}
    </div>
  );
}

/**
 * Full-page section demonstrating how the Mobile App and Response System work together.
 * The Mobile App is on the left; the Operations Center Response System is on the right.
 * Pressing and holding the SOS button for 3 seconds triggers the simulated emergency
 * transmission, alert receipt, map pinning, and dispatch workflow.
 */
export function AppResponseDemo() {
  const desktopMapImageRef = useRef<HTMLImageElement>(null);
  const mobileMapImageRef = useRef<HTMLImageElement>(null);
  const mobileDialogRef = useRef<HTMLDialogElement>(null);
  const mobileScreen = byId("hero-primary");
  const {
    phase,
    countdown,
    processingStatus,
    holdLabel,
    beginHold,
    cancelHold,
    dismissReport,
    processReport,
  } = useSosSimulation();

  const [dismissedReceived, setDismissedReceived] = useState(false);

  // The modal is active on mobile whenever an alert is received unless explicitly closed
  const isMobileModalOpen = phase === "received" && !dismissedReceived;

  const handleCloseMobileModal = useCallback(() => {
    setDismissedReceived(true);
  }, []);

  const handleOpenMobileModal = useCallback(() => {
    setDismissedReceived(false);
  }, []);

  const handleResetDemo = useCallback(() => {
    dismissReport();
    setDismissedReceived(false);
  }, [dismissReport]);

  // A native modal stays above page layers and keeps focus inside the result.
  // Only lock the page while the mobile dialog is actually visible.
  useEffect(() => {
    const dialog = mobileDialogRef.current;
    if (!dialog || !isMobileModalOpen) return;

    const mobile = window.matchMedia("(max-width: 1023px)");
    const previousOverflow = document.body.style.overflow;
    const syncDialog = () => {
      if (mobile.matches) {
        if (!dialog.open) dialog.showModal();
        document.body.style.overflow = "hidden";
      } else {
        dialog.close();
        document.body.style.overflow = previousOverflow;
      }
    };
    syncDialog();
    mobile.addEventListener("change", syncDialog);
    return () => {
      mobile.removeEventListener("change", syncDialog);
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [isMobileModalOpen]);

  return (
    <section
      id="demo"
      aria-labelledby="demo-heading"
      className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-ink py-[clamp(5rem,9vw,9rem)] text-text-light"
    >
      {/* Ambient background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-15"
        style={{
          background:
            "radial-gradient(60% 50% at 50% 40%, var(--color-accent) 0%, transparent 70%)",
        }}
      />

      {/* Main Section Title — Only main title per requirement */}
      <Container className="relative z-10 text-center">
        <h2
          id="demo-heading"
          className="text-center text-[length:var(--text-h2)] font-bold tracking-tight text-text-light"
        >
          Demo of the App and Response System.
        </h2>
      </Container>

      {/* Side-by-side layout: Mobile App on the left, Response System on the right */}
      <Container className="relative z-10 mt-10 max-w-[1360px] lg:mt-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10 xl:gap-14">
          {/* LEFT: Mobile App */}
          <div className="flex flex-col items-center lg:col-span-5 xl:col-span-4">
            <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-dark">
              <span
                className={`size-2 rounded-full ${
                  phase === "holding"
                    ? "bg-accent animate-ping"
                    : phase === "received"
                      ? "bg-accent"
                      : "bg-emerald-500"
                }`}
              />
              <span>Citizen Mobile App</span>
            </div>

            <div className="demo-phone-interaction w-[min(78vw,19.5rem)]">
              <PhoneFrame
                screenshot={mobileScreen}
                slot="hero-primary"
                chrome
                dynamicIsland={false}
                sizes="(min-width: 1024px) 310px, 78vw"
                overlay={
                  <div className="hero-sos-control">
                    {phase === "idle" ? (
                      <div
                        className="pointer-events-none absolute bottom-[15.5%] left-1/2 z-30 flex flex-col items-center"
                        style={{ animation: "demo-hold-bounce 1.8s ease-in-out infinite" }}
                        aria-hidden="true"
                      >
                        <div className="flex items-center gap-1.5 rounded-full border border-white/30 bg-accent px-3 py-1 text-[0.72rem] font-bold tracking-wide text-white shadow-[0_4px_18px_rgba(217,54,66,0.75)]">
                          <Pointer size={13} strokeWidth={2.4} className="rotate-[-20deg]" />
                          <span>Hold this</span>
                        </div>
                        <div className="mt-0.5 text-accent drop-shadow-[0_2px_6px_rgba(217,54,66,0.9)]">
                          <ArrowDown size={14} strokeWidth={3} />
                        </div>
                      </div>
                    ) : (
                      <span id="demo-sos-hint" className="hero-sos-hint" aria-hidden="true">
                        {holdLabel}
                      </span>
                    )}

                    <button
                      type="button"
                      className="hero-sos-hold-button"
                      data-phase={phase}
                      aria-label={holdLabel}
                      aria-describedby="demo-sos-hint"
                      disabled={phase === "received"}
                      onPointerDown={(event) => {
                        if (event.pointerType === "mouse" && event.button !== 0) return;
                        event.preventDefault();
                        event.currentTarget.setPointerCapture(event.pointerId);
                        beginHold();
                      }}
                      onPointerUp={cancelHold}
                      onPointerCancel={cancelHold}
                      onLostPointerCapture={cancelHold}
                      onKeyDown={(event) => {
                        if ((event.key === " " || event.key === "Enter") && !event.repeat) {
                          event.preventDefault();
                          beginHold();
                        }
                      }}
                      onKeyUp={(event) => {
                        if (event.key === " " || event.key === "Enter") {
                          event.preventDefault();
                          cancelHold();
                        }
                      }}
                      onBlur={cancelHold}
                      onContextMenu={(event) => event.preventDefault()}
                    >
                      <span aria-hidden="true" className="hero-sos-hold-ring" />
                    </button>
                  </div>
                }
              />
            </div>

            <div className="mt-4 flex flex-col items-center text-center">
              <p className="max-w-[280px] text-xs text-muted-dark">
                {phase === "idle" && "Press and hold the SOS button for 3 seconds to test the live emergency flow"}
                {phase === "holding" && `Holding SOS button · ${countdown} second${countdown === 1 ? "" : "s"} remaining`}
                {phase === "received" && "Emergency alert sent to the operations response system"}
              </p>

              {phase === "received" && (
                <div className="mt-2.5 flex items-center gap-3 text-xs lg:hidden">
                  <button
                    type="button"
                    onClick={handleOpenMobileModal}
                    className="rounded-md bg-accent/15 px-2.5 py-1 text-xs font-semibold text-accent ring-1 ring-accent/30 hover:bg-accent/25"
                  >
                    View Result Modal
                  </button>
                  <button
                    type="button"
                    onClick={handleResetDemo}
                    className="text-xs text-muted-dark underline underline-offset-2 hover:text-text-light"
                  >
                    Reset Demo
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Response System */}
          <div className="flex flex-col lg:col-span-7 xl:col-span-8">
            {/* Operations Console Window Header */}
            <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between rounded-t-[calc(var(--radius-card)+0.4rem)] border border-b-0 border-white/15 bg-ink-raised px-4 py-3 text-xs">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="size-2.5 rounded-full bg-ink-line" />
                  <span className="size-2.5 rounded-full bg-ink-line" />
                  <span className="size-2.5 rounded-full bg-ink-line" />
                </div>
                <span className="ml-2 text-[0.8rem] font-semibold text-text-light/90">
                  Operations Center — Response System
                </span>
              </div>

              <div className="flex items-center gap-2 text-[0.75rem]">
                {phase === "idle" && (
                  <span className="inline-flex items-center gap-1.5 text-muted-dark">
                    <span className="size-2 rounded-full bg-emerald-500/80" />
                    Standby · Ready for Reports
                  </span>
                )}
                {phase === "holding" && (
                  <span className="inline-flex items-center gap-1.5 font-medium text-yellow-400">
                    <span className="size-2 rounded-full bg-yellow-400 animate-ping" />
                    Receiving Carrier Signal ({countdown}s)...
                  </span>
                )}
                {phase === "received" && (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-accent animate-pulse">
                    <span className="size-2 rounded-full bg-accent animate-ping" />
                    Live Emergency Alert Active
                  </span>
                )}
              </div>
            </div>

            {/* Main Response System Monitor */}
            <div
              className="demo-system-response relative aspect-[16/10] w-full rounded-t-none rounded-b-[calc(var(--radius-card)+0.4rem)]"
              data-report={phase}
            >
              <Image
                ref={desktopMapImageRef}
                src={RESPONSE_SYSTEM_IMAGE}
                alt="SOS Response System operations center with an incident map and monitoring panels."
                width={1642}
                height={958}
                sizes="(min-width: 1280px) 780px, (min-width: 1024px) 58vw, 95vw"
                className="h-full w-full object-cover"
              />

              <span aria-hidden="true" className="hero-system-response-shade" />

              {phase === "received" && (
                <DemoIncidentMapOverlay targetRef={desktopMapImageRef} showRoute={processingStatus !== "pending"} />
              )}

              {/* Incoming Emergency Report Alert Modal */}
              <section
                className="hero-incoming-report max-lg:hidden"
                aria-label="Simulated incoming emergency report"
                aria-hidden={phase !== "received"}
              >
                <div aria-hidden="true" className="hero-incoming-report-signal">
                  <BellRing size={18} strokeWidth={1.7} />
                </div>
                <div className="hero-incoming-report-copy">
                  <p className="hero-incoming-report-eyebrow">{sosSimulation.popup.eyebrow}</p>
                  <h3 className="text-base font-bold text-text-light">{sosSimulation.popup.title}</h3>
                </div>
                <button
                  type="button"
                  className="hero-incoming-report-close"
                  onClick={dismissReport}
                  aria-label={sosSimulation.popup.dismissLabel}
                  tabIndex={phase === "received" ? 0 : -1}
                >
                  <X aria-hidden="true" size={16} strokeWidth={1.7} />
                </button>

                <div className="hero-incoming-report-body">
                  <p>{sosSimulation.popup.description}</p>
                  <div className="hero-incoming-report-meta">
                    <span>
                      <Clock3 aria-hidden="true" size={13} strokeWidth={1.8} />
                      {sosSimulation.popup.submitted}
                    </span>
                  </div>

                  {/* Processing Demonstration */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
                    <div className="flex min-w-0 flex-1 basis-[10rem] items-start gap-2 text-text-light">
                      <span
                        aria-hidden="true"
                        className={`mt-1 size-2 shrink-0 rounded-full ${
                          processingStatus === "dispatched"
                            ? "bg-emerald-500"
                            : processingStatus === "processing"
                              ? "bg-blue-400"
                              : "bg-status-pending"
                        }`}
                      />
                      <span className="min-w-0 text-[0.72rem] font-medium leading-snug">
                        {processingStatus === "dispatched"
                          ? "Ongoing · Assigned & Responders En Route"
                          : processingStatus === "processing"
                            ? "Processing · Assigning Nearest Units..."
                            : sosSimulation.popup.status}
                      </span>
                    </div>

                    {processingStatus === "pending" && (
                      <button
                        type="button"
                        onClick={processReport}
                        className="shrink-0 whitespace-nowrap rounded bg-accent px-2.5 py-1 text-[0.7rem] font-semibold text-white transition-colors hover:bg-accent-strong"
                      >
                        Process &amp; Assign
                      </button>
                    )}
                    {processingStatus === "processing" && (
                      <span className="text-[0.7rem] text-muted-dark animate-pulse">Assigning...</span>
                    )}
                    {processingStatus === "dispatched" && (
                      <span className="text-[0.7rem] font-semibold text-emerald-400">Unit #104 Dispatched</span>
                    )}
                  </div>

                  <small className="mt-2 block text-muted-dark">{sosSimulation.popup.soundNote}</small>
                </div>
              </section>
            </div>

            {/* Helper summary beneath CAD */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-dark">
              <span>Incident review, verification, responder assignment, and real-time CAD status tracking</span>
              {phase === "received" && (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleOpenMobileModal}
                    className="text-xs text-accent underline underline-offset-2 hover:text-accent-strong lg:hidden"
                  >
                    View Result Modal
                  </button>
                  <button
                    type="button"
                    onClick={handleResetDemo}
                    className="text-xs text-accent underline underline-offset-2 hover:text-accent-strong"
                  >
                    Reset Demo
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </Container>

      {/* Mobile Emergency Result Modal — appears directly in viewport on mobile without scrolling */}
      {isMobileModalOpen && (
        <dialog
          ref={mobileDialogRef}
          aria-labelledby="mobile-demo-result-title"
          className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[390px] overflow-y-auto overscroll-contain rounded-2xl border border-white/20 bg-ink-raised p-0 text-text-light shadow-[0_25px_60px_rgba(0,0,0,0.9)] backdrop:bg-ink/80 backdrop:backdrop-blur-md lg:hidden"
          onCancel={(event) => {
            event.preventDefault();
            handleCloseMobileModal();
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) handleCloseMobileModal();
          }}
        >
          <div
            className="relative flex w-full min-w-0 flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 px-4 py-2 bg-ink/75">
              <div className="flex items-center gap-2">
                <span className="relative flex size-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-80" />
                  <span className="relative inline-flex size-2.5 rounded-full bg-accent" />
                </span>
                <span className="text-xs font-semibold tracking-wide text-text-light/95">
                  Operations Center — Alert Result
                </span>
              </div>
              <button
                type="button"
                onClick={handleCloseMobileModal}
                className="flex size-11 shrink-0 items-center justify-center rounded-full text-muted-dark hover:bg-white/10 hover:text-text-light transition-colors"
                aria-label="Close modal"
              >
                <X size={16} strokeWidth={2.2} />
              </button>
            </div>

            {/* Map Preview with Pin Marker */}
            <div className="relative aspect-[1642/958] w-full overflow-hidden bg-ink shrink-0">
              <Image
                ref={mobileMapImageRef}
                src={RESPONSE_SYSTEM_IMAGE}
                alt="SOS Response System incident map"
                width={1642}
                height={958}
                sizes="(max-width: 422px) calc(100vw - 2rem), 390px"
                className="h-full w-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-raised via-transparent to-black/30" />

              <DemoIncidentMapOverlay targetRef={mobileMapImageRef} showRoute={processingStatus !== "pending"} />
            </div>

            {/* Modal Content */}
            <div className="p-4 flex flex-col gap-3">
              {/* Alert Eyebrow & Title */}
              <div className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-white shadow-[0_0_15px_rgba(217,54,66,0.6)]">
                  <BellRing size={18} strokeWidth={2} className="animate-pulse" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[0.62rem] font-bold uppercase tracking-wider text-accent">
                    {sosSimulation.popup.eyebrow}
                  </p>
                  <h3
                    id="mobile-demo-result-title"
                    className="mt-0.5 text-base font-bold leading-snug text-text-light"
                  >
                    {sosSimulation.popup.title}
                  </h3>
                </div>
              </div>

              {/* Description */}
              <p className="text-xs leading-relaxed text-text-light/85">
                {sosSimulation.popup.description}
              </p>

              {/* Meta details */}
              <div className="flex items-center gap-1.5 text-[0.7rem] text-muted-dark">
                <Clock3 size={12} strokeWidth={1.8} className="text-accent" />
                <span>{sosSimulation.popup.submitted}</span>
              </div>

              {/* Interactive Processing Status Banner */}
              <div className="rounded-xl border border-white/10 bg-ink/80 p-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      aria-hidden="true"
                      className={`size-2 shrink-0 rounded-full ${
                        processingStatus === "dispatched"
                          ? "bg-emerald-500"
                          : processingStatus === "processing"
                            ? "bg-blue-400 animate-ping"
                            : "bg-status-pending"
                      }`}
                    />
                    <span className="min-w-0 text-xs font-medium leading-snug text-text-light">
                      {processingStatus === "dispatched"
                        ? "Assigned & Responders En Route"
                        : processingStatus === "processing"
                          ? "Assigning Nearest Units..."
                          : sosSimulation.popup.status}
                    </span>
                  </div>

                  {processingStatus === "pending" && (
                    <button
                      type="button"
                      onClick={processReport}
                      className="min-h-11 w-full rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-white shadow transition-transform hover:bg-accent-strong active:scale-95"
                    >
                      Process &amp; Assign
                    </button>
                  )}
                  {processingStatus === "processing" && (
                    <span className="shrink-0 text-xs font-medium text-muted-dark animate-pulse">
                      Assigning...
                    </span>
                  )}
                  {processingStatus === "dispatched" && (
                    <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[0.72rem] font-semibold text-emerald-400 ring-1 ring-emerald-500/30">
                      Unit #104 Dispatched
                    </span>
                  )}
                </div>
              </div>

              {/* Sound Note */}
              <p className="text-[0.62rem] text-muted-dark">
                {sosSimulation.popup.soundNote}
              </p>

              {/* Modal Actions */}
              <div className="mt-1 flex items-center justify-between border-t border-white/10 pt-3">
                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="min-h-11 text-xs text-accent underline underline-offset-2 hover:text-accent-strong font-medium"
                >
                  Reset Demo
                </button>
                <button
                  type="button"
                  onClick={handleCloseMobileModal}
                  className="min-h-11 rounded-lg bg-white/10 px-4 py-2 text-sm font-medium text-text-light transition-colors hover:bg-white/15"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </dialog>
      )}
    </section>
  );
}

