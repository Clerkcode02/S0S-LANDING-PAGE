"use client";

import Image from "next/image";
import Link from "next/link";
import type { MouseEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { ArrowDownRight, BellRing, Clock3, MapPin, X } from "lucide-react";
import { byId } from "@/config/screenshots";
import { PhoneFrame } from "@/components/device/PhoneFrame";
import { sosSimulation } from "@/content/sosSimulation";
import { loadGsap } from "@/lib/motion/gsap";
import "./HeroSystemShowcase.css";

const RESPONSE_SYSTEM_IMAGE = "/images/response-system/response-system.webp";
const HERO_CAD_REPORT_PIN = { x: 1016, y: 370 } as const;
const HERO_CAD_ROUTES = [
  {
    id: "south-responder",
    path: "M 1016 622 L 1033 588 L 1014 560 L 1006 540 L 1005 518 L 996 495 L 994 485 L 1007 444 L 1018 412 L 1023 394",
    origin: { x: 1016, y: 622 },
    badgeColor: "#2563eb",
    dur: "3.4s",
    begin: "0s",
  },
  {
    id: "west-corridor",
    path: "M 750 478 L 800 459 L 850 440 L 900 422 L 950 404 L 992 388",
    origin: { x: 750, y: 478 },
    badgeColor: "#2563eb",
    dur: "3.2s",
    begin: "-1.1s",
  },
  {
    id: "northeast-corridor",
    path: "M 1152 168 L 1106 238 L 1070 294 L 1040 342 L 1032 353",
    origin: { x: 1152, y: 168 },
    badgeColor: "#16a34a",
    dur: "3.0s",
    begin: "-2.0s",
  },
] as const;
type SimulationPhase = "idle" | "holding" | "received";

function jumpToSection(event: MouseEvent<HTMLAnchorElement>, sectionId: string) {
  // Keep the anchor's normal behavior for new tabs and other modified clicks.
  if (
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return;
  }

  const target = document.getElementById(sectionId);
  if (!target) return;

  event.preventDefault();

  // These hero shortcuts should arrive immediately. Temporarily overriding the
  // root behavior avoids the site's global smooth scroll while preserving it
  // for every other in-page link.
  const root = document.documentElement;
  const previousScrollBehavior = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  window.history.pushState(null, "", `#${sectionId}`);
  target.scrollIntoView({ block: "start" });
  root.style.scrollBehavior = previousScrollBehavior;
}

/**
 * A single hero scene that connects the citizen-facing mobile app to the
 * operations-center response system. Each layer is a real, independently
 * focusable link to the section that explains it in detail.
 */
export function HeroSystemShowcase() {
  const stageRef = useRef<HTMLDivElement>(null);
  const mobileScreen = byId("hero-primary");
  const [phase, setPhase] = useState<SimulationPhase>("idle");
  const [countdown, setCountdown] = useState(3);
  const holdActiveRef = useRef(false);
  const timersRef = useRef<number[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    // Drive mobile movement in JavaScript as well as providing the CSS fallback.
    // This avoids relying on Safari's playback of decorative CSS animations.
    const mobileMotion = window.matchMedia(
      "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
    );
    let visible = false;
    let cancelled = false;
    let loading = false;
    let cleanup: (() => void) | undefined;

    const update = () => {
      if (!mobileMotion.matches || !visible || document.hidden) {
        cleanup?.();
        cleanup = undefined;
        return;
      }
      if (loading || cleanup) return;

      loading = true;
      void loadGsap().then(({ gsap }) => {
        loading = false;
        if (cancelled || !mobileMotion.matches || !visible || document.hidden) return;

        stage.dataset.mobileMotion = "true";
        const context = gsap.context(() => {
          gsap.to(stage.querySelector(".hero-system-response"), {
            y: -10, scale: 1.015, duration: 2.6,
            repeat: -1, yoyo: true, ease: "sine.inOut",
          });
          gsap.to(stage.querySelector(".hero-system-phone-float"), {
            y: -16, duration: 2,
            repeat: -1, yoyo: true, ease: "sine.inOut",
          });
        }, stage);
        cleanup = () => {
          context.revert();
          delete stage.dataset.mobileMotion;
        };
      }).catch(() => {
        // Keep the CSS fallback if the optional animation chunk cannot load.
        loading = false;
      });
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(stage);
    mobileMotion.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);

    return () => {
      cancelled = true;
      observer.disconnect();
      mobileMotion.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
      cleanup?.();
    };
  }, []);

  const clearHoldTimers = () => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current = [];
  };

  const prepareAudio = () => {
    try {
      const AudioContextClass = window.AudioContext;
      const context = audioContextRef.current ?? new AudioContextClass();
      audioContextRef.current = context;
      void context.resume();
    } catch {
      // The visual simulation remains fully functional when audio is unavailable.
    }
  };

  const playNotification = () => {
    const context = audioContextRef.current;
    if (!context) return;

    void context.resume().then(() => {
      const start = context.currentTime + 0.02;
      const notes = [880, 660, 880];

      notes.forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const noteStart = start + index * 0.16;
        const noteEnd = noteStart + 0.12;

        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(frequency, noteStart);
        gain.gain.setValueAtTime(0.0001, noteStart);
        gain.gain.exponentialRampToValueAtTime(0.18, noteStart + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.0001, noteEnd);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(noteStart);
        oscillator.stop(noteEnd + 0.02);
      });
    }).catch(() => {
      // Browsers may still decline playback; the interface explains this possibility.
    });
  };

  const completeHold = () => {
    if (!holdActiveRef.current) return;
    holdActiveRef.current = false;
    clearHoldTimers();
    setPhase("received");
    playNotification();
  };

  const beginHold = () => {
    if (phase !== "idle" || holdActiveRef.current) return;

    prepareAudio();
    holdActiveRef.current = true;
    setCountdown(3);
    setPhase("holding");
    timersRef.current = [
      window.setTimeout(() => setCountdown(2), 1_000),
      window.setTimeout(() => setCountdown(1), 2_000),
      window.setTimeout(completeHold, sosSimulation.holdDurationMs),
    ];
  };

  const cancelHold = () => {
    if (!holdActiveRef.current) return;
    holdActiveRef.current = false;
    clearHoldTimers();
    setCountdown(3);
    setPhase("idle");
  };

  const dismissReport = () => {
    clearHoldTimers();
    holdActiveRef.current = false;
    setCountdown(3);
    setPhase("idle");
  };

  useEffect(() => {
    return () => {
      holdActiveRef.current = false;
      clearHoldTimers();
      const context = audioContextRef.current;
      audioContextRef.current = null;
      if (context && context.state !== "closed") {
        void context.close().catch(() => {
          // Cleanup can race with browser shutdown or development refreshes.
        });
      }
    };
  }, []);

  const holdLabel =
    phase === "holding"
      ? `${sosSimulation.holding} · ${countdown}`
      : phase === "received"
        ? sosSimulation.received
        : sosSimulation.instruction;

  return (
    <div ref={stageRef} className="hero-system-stage preserve-3d" aria-label="Explore the SOS platform">
      <div className="hero-system-response group" data-report={phase}>
        <Link
          href="#response-system"
          className="hero-system-response-media"
          aria-label="Explore the Response System"
          onClick={(event) => jumpToSection(event, "response-system")}
        >
          <Image
            src={RESPONSE_SYSTEM_IMAGE}
            alt="SOS Response System operations center with an incident map and monitoring panels."
            width={1642}
            height={958}
            sizes="(min-width: 1280px) 620px, (min-width: 1024px) 48vw, 92vw"
            fetchPriority="high"
            className="h-full w-full object-cover"
          />
          <span aria-hidden="true" className="hero-system-response-shade" />
          <svg
            aria-hidden="true"
            viewBox="0 0 1642 958"
            preserveAspectRatio="xMidYMid slice"
            className="hero-cad-route-overlay"
          >
            <defs>
              <radialGradient id="hero-cad-dot-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.95" />
                <stop offset="45%" stopColor="#2563eb" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="hero-cad-report-glow" cx="50%" cy="50%" r="50%">
                <stop offset="32%" stopColor="#ef4444" stopOpacity="0" />
                <stop offset="58%" stopColor="#d93642" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#d93642" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Animated broken/dashed blue route lines stopping cleanly at the report pin edge */}
            {HERO_CAD_ROUTES.map((route) => (
              <g key={route.id}>
                <path
                  d={route.path}
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.55)"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={route.path}
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray="16 14"
                  className="hero-cad-route-flow"
                />
              </g>
            ))}

            {/* Glowing blue/white dots continuously following each route toward the report */}
            {HERO_CAD_ROUTES.map((route) => (
              <g key={`${route.id}-dot`} className="hero-cad-route-dot">
                <circle cx="0" cy="0" r="24" fill="url(#hero-cad-dot-glow)" className="hero-cad-dot-halo" />
                <circle cx="0" cy="0" r="9.5" fill="#2563eb" stroke="rgba(255, 255, 255, 0.9)" strokeWidth="2.2" />
                <circle cx="0" cy="0" r="4.5" fill="#ffffff" />
                <animateMotion
                  dur={route.dur}
                  begin={route.begin}
                  repeatCount="indefinite"
                  path={route.path}
                  keyPoints="0;1"
                  keyTimes="0;1"
                  calcMode="linear"
                />
              </g>
            ))}

            {/* Small responder car icon at the end of each route line */}
            {HERO_CAD_ROUTES.map((route) => (
              <g
                key={`${route.id}-car`}
                transform={`translate(${route.origin.x} ${route.origin.y})`}
              >
                <circle
                  cx="0"
                  cy="0"
                  r="20"
                  fill={route.badgeColor}
                  stroke="#ffffff"
                  strokeWidth="3"
                />
                <path
                  d="M -7 -1 L -5.5 -6.5 C -5.1 -7.6 -4.2 -8.2 -3 -8.2 L 3 -8.2 C 4.2 -8.2 5.1 -7.6 5.5 -6.5 L 7 -1 L 8.5 -0.3 C 9.3 0.1 9.8 0.9 9.8 1.8 L 9.8 5.2 C 9.8 6 9.1 6.6 8.3 6.6 L 7.4 6.6 L 7.4 8.2 C 7.4 8.9 6.8 9.5 6.1 9.5 L 5.1 9.5 C 4.4 9.5 3.8 8.9 3.8 8.2 L 3.8 6.6 L -3.8 6.6 L -3.8 8.2 C -3.8 8.9 -4.4 9.5 -5.1 9.5 L -6.1 9.5 C -6.8 9.5 -7.4 8.9 -7.4 8.2 L -7.4 6.6 L -8.3 6.6 C -9.1 6.6 -9.8 6 -9.8 5.2 L -9.8 1.8 C -9.8 0.9 -9.3 0.1 -8.5 -0.3 Z M -4.2 -5.8 L -5.3 -1.6 L 5.3 -1.6 L 4.2 -5.8 Z"
                  fill="#ffffff"
                />
                <circle cx="-5.8" cy="2.6" r="1.4" fill={route.badgeColor} />
                <circle cx="5.8" cy="2.6" r="1.4" fill={route.badgeColor} />
              </g>
            ))}

            {/* Continuous blinking red radar rings around the outside of the report pin */}
            <g transform={`translate(${HERO_CAD_REPORT_PIN.x} ${HERO_CAD_REPORT_PIN.y})`}>
              <circle cx="0" cy="0" r="76" fill="url(#hero-cad-report-glow)" className="hero-cad-report-blink" />
              <circle
                cx="0"
                cy="0"
                r="40"
                fill="none"
                stroke="rgba(239, 68, 68, 0.72)"
                strokeWidth="5"
                className="hero-cad-report-wave"
              />
              <circle
                cx="0"
                cy="0"
                r="40"
                fill="none"
                stroke="rgba(239, 68, 68, 0.52)"
                strokeWidth="4"
                className="hero-cad-report-wave hero-cad-report-wave-delayed"
              />
              <circle
                cx="0"
                cy="0"
                r="28"
                fill="none"
                stroke="rgba(239, 68, 68, 0.85)"
                strokeWidth="4"
                className="hero-cad-report-core-blink"
              />
            </g>
          </svg>
          <span className="hero-system-label hero-system-label-response">
            <span>
              <small>Response System</small>
              How it works
            </span>
            <ArrowDownRight aria-hidden="true" size={18} strokeWidth={1.6} />
          </span>
        </Link>

        <div className="hero-report-map-marker" aria-hidden="true">
          <span className="hero-report-map-ping" />
          <span className="hero-report-map-pin">
            <MapPin size={17} strokeWidth={2.2} />
          </span>
          <span className="hero-report-map-label">{sosSimulation.popup.locationLabel}</span>
        </div>

        <section
          className="hero-incoming-report"
          aria-label="Simulated incoming emergency report"
          aria-hidden={phase !== "received"}
        >
          <div aria-hidden="true" className="hero-incoming-report-signal">
            <BellRing size={18} strokeWidth={1.7} />
          </div>
          <div className="hero-incoming-report-copy">
            <p className="hero-incoming-report-eyebrow">{sosSimulation.popup.eyebrow}</p>
            <h2>{sosSimulation.popup.title}</h2>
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
            <div className="hero-incoming-report-status">
              <span aria-hidden="true" />
              {sosSimulation.popup.status}
            </div>
            <small>{sosSimulation.popup.soundNote}</small>
          </div>
        </section>
      </div>

      <div className="hero-system-mobile group">
        <span className="hero-system-phone-float block">
          <PhoneFrame
            screenshot={mobileScreen}
            slot="hero-primary"
            priority
            chrome
            dynamicIsland={false}
            className="hero-real-phone"
            sizes="(min-width: 1024px) 220px, 42vw"
            overlay={
              <div className="hero-sos-control">
                <span aria-hidden="true" className="hero-phone-island">
                  <span className="hero-phone-camera" />
                </span>
                <span aria-hidden="true" className="hero-phone-glass-glare" />
                <button
                  type="button"
                  className="hero-sos-hold-button"
                  data-phase={phase}
                  aria-label={holdLabel}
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
                  <span aria-hidden="true" className="hero-sos-blink-glow" />
                  <span aria-hidden="true" className="hero-sos-blink-ring" />
                  <span aria-hidden="true" className="hero-sos-hold-ring" />
                </button>
              </div>
            }
          />
        </span>
        <Link
          href="#how-it-works"
          className="hero-system-label hero-system-label-mobile"
          aria-label="See how the SOS mobile app works"
          onClick={(event) => jumpToSection(event, "how-it-works")}
        >
          <span>
            <small>Citizen app</small>
            How it works
          </span>
          <ArrowDownRight aria-hidden="true" size={17} strokeWidth={1.6} />
        </Link>
      </div>

      <span aria-hidden="true" className="hero-system-signal hero-system-signal-one" />
      <span aria-hidden="true" className="hero-system-signal hero-system-signal-two" />
    </div>
  );
}
