"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { SustainableDevelopmentGoal } from "@/content/sdgs";

export default function GoalDetails({ goal, onClose }: { goal: SustainableDevelopmentGoal; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const overflow = document.body.style.overflow;
    const paddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${parseFloat(getComputedStyle(document.body).paddingRight) + scrollbarWidth}px`;
    }
    document.body.style.overflow = "hidden";
    dialog.showModal();

    return () => {
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="sdg-details-title"
      aria-describedby="sdg-details-description"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[94vw] max-w-4xl overflow-y-auto rounded-2xl border border-ink-line bg-ink p-0 text-text-light shadow-2xl backdrop:bg-black/85"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-ink-line bg-ink px-5 py-3">
        <p className="text-sm font-semibold">Sustainable Development Goal {goal.number}</p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close goal details"
          className="flex size-11 shrink-0 items-center justify-center rounded-full border border-white/20 text-2xl hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-accent"
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>
      <div className="grid items-center gap-6 p-5 sm:grid-cols-2 sm:gap-8 sm:p-8">
        <Image
          src={goal.icon}
          alt={`United Nations Sustainable Development Goal ${goal.number}: ${goal.title}`}
          width={1500}
          height={1500}
          sizes="(min-width: 640px) 400px, 90vw"
          className="mx-auto h-auto w-full max-w-sm rounded-[var(--radius-control)]"
        />
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">SDG {goal.number}</p>
          <h3 id="sdg-details-title" className="mt-2 text-2xl leading-tight sm:text-3xl">{goal.title}</h3>
          <p id="sdg-details-description" className="mt-4 leading-relaxed text-muted-dark">{goal.description}</p>
        </div>
      </div>
    </dialog>
  );
}
