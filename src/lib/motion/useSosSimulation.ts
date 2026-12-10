"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { sosSimulation } from "@/content/sosSimulation";

export type SimulationPhase = "idle" | "holding" | "received";
export type ProcessingStatus = "pending" | "processing" | "dispatched";

export function useSosSimulation() {
  const [phase, setPhase] = useState<SimulationPhase>("idle");
  const [countdown, setCountdown] = useState(3);
  const [processingStatus, setProcessingStatus] = useState<ProcessingStatus>("pending");
  const holdActiveRef = useRef(false);
  const timersRef = useRef<number[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioBufferRef = useRef<Promise<AudioBuffer | null> | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  const clearHoldTimers = useCallback(() => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current = [];
  }, []);

  const prepareAudio = useCallback(() => {
    try {
      const AudioContextClass = window.AudioContext;
      const context = audioContextRef.current ?? new AudioContextClass();
      audioContextRef.current = context;
      void context.resume().catch(() => {});
      audioBufferRef.current ??= fetch("/audio/new-report-sfx.mp3")
        .then((response) => {
          if (!response.ok) throw new Error("Unable to load alert sound");
          return response.arrayBuffer();
        })
        .then((data) => context.decodeAudioData(data))
        .catch(() => {
          if (audioContextRef.current === context) audioBufferRef.current = null;
          return null;
        });
    } catch {
      // Audio is an enhancement; simulation remains fully functional without it.
    }
  }, []);

  const playNotification = useCallback(() => {
    const context = audioContextRef.current;
    if (!context) return;

    void context.resume().then(async () => {
      const buffer = await audioBufferRef.current;
      if (!buffer || context.state === "closed" || audioContextRef.current !== context) return;

      audioSourceRef.current?.stop();
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.connect(context.destination);
      audioSourceRef.current = source;
      source.onended = () => {
        source.disconnect();
        if (audioSourceRef.current === source) audioSourceRef.current = null;
      };
      source.start();
    }).catch(() => {
      // Browser autoplay policy might reject; visual indicators suffice.
    });
  }, []);

  const completeHold = useCallback(() => {
    if (!holdActiveRef.current) return;
    holdActiveRef.current = false;
    clearHoldTimers();
    setPhase("received");
    setProcessingStatus("pending");
    playNotification();
  }, [clearHoldTimers, playNotification]);

  const beginHold = useCallback(() => {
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
  }, [completeHold, phase, prepareAudio]);

  const cancelHold = useCallback(() => {
    if (!holdActiveRef.current) return;
    holdActiveRef.current = false;
    clearHoldTimers();
    setCountdown(3);
    setPhase("idle");
  }, [clearHoldTimers]);

  const dismissReport = useCallback(() => {
    clearHoldTimers();
    holdActiveRef.current = false;
    setCountdown(3);
    setPhase("idle");
    setProcessingStatus("pending");
  }, [clearHoldTimers]);

  const processReport = useCallback(() => {
    setProcessingStatus("processing");
    window.setTimeout(() => {
      setProcessingStatus("dispatched");
    }, 900);
  }, []);

  useEffect(() => {
    return () => {
      holdActiveRef.current = false;
      clearHoldTimers();
      const context = audioContextRef.current;
      audioContextRef.current = null;
      audioBufferRef.current = null;
      audioSourceRef.current = null;
      if (context && context.state !== "closed") {
        void context.close().catch(() => {
          // Cleanup can race with browser shutdown or development refreshes.
        });
      }
    };
  }, [clearHoldTimers]);

  const holdLabel =
    phase === "holding"
      ? `${sosSimulation.holding} · ${countdown}`
      : phase === "received"
        ? sosSimulation.received
        : sosSimulation.instruction;

  return {
    phase,
    countdown,
    processingStatus,
    holdLabel,
    beginHold,
    cancelHold,
    completeHold,
    dismissReport,
    processReport,
  };
}

