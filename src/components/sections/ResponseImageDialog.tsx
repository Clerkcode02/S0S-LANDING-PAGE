"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { ResponseStep } from "./ResponseSystemStory";

export default function EnlargedImage({ step, onClose }: { step: ResponseStep; onClose: () => void }) {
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
      aria-label={`Enlarged image: ${step.title}`}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 m-auto h-fit max-h-[94dvh] w-[94vw] max-w-7xl overflow-visible rounded-2xl border border-white/15 bg-ink p-0 text-text-light shadow-2xl backdrop:bg-black/85"
    >
      <div className="flex items-center justify-between gap-4 px-4 py-3">
        <p className="text-sm font-semibold">{step.title}</p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close enlarged image"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 text-2xl hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-accent"
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>
      <div className="relative h-[75dvh] max-h-[calc(94dvh-5rem)]">
        <Image src={step.image} alt={step.alt} fill sizes="(min-width: 1366px) 1280px, 94vw" className="object-contain" />
      </div>
    </dialog>
  );
}
