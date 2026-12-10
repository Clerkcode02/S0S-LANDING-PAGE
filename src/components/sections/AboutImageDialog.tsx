"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { about } from "@/content/sections";

export default function AboutImageDialog({ onClose }: { onClose: () => void }) {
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
      aria-labelledby="about-details-title"
      aria-describedby="about-details-description"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[94vw] max-w-6xl overflow-y-auto rounded-2xl border border-ink-line bg-ink p-0 text-text-light shadow-2xl backdrop:bg-black/85"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-ink-line bg-ink px-5 py-3">
        <p className="text-sm font-semibold">One coordinated flow</p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close About details"
          className="flex size-11 shrink-0 items-center justify-center rounded-full border border-white/20 text-2xl hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-accent"
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>
      <div className="grid items-center gap-6 p-5 lg:grid-cols-[3fr_2fr] lg:gap-8 lg:p-8">
        <Image
          src="/images/response-system/one-coordinated-square.webp"
          alt="One coordinated flow: Citizen reporting, operations center coordination, and responder dispatch"
          width={2048}
          height={2048}
          sizes="(min-width: 1280px) 640px, (min-width: 1024px) 56vw, 90vw"
          className="h-auto w-full rounded-xl object-contain"
        />
        <div>
          <h3 id="about-details-title" className="text-2xl leading-tight sm:text-3xl">{about.headline}</h3>
          <p id="about-details-description" className="mt-4 leading-relaxed text-muted-dark">{about.body}</p>
          <ol className="mt-6 space-y-4">
            {about.flow.map((step) => (
              <li key={step.id}>
                <h4 className="font-semibold text-text-light">{step.title}</h4>
                <p className="mt-1 text-sm leading-relaxed text-muted-dark">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </dialog>
  );
}
