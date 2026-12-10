"use client";

import dynamic from "next/dynamic";
import { useState, type ReactNode } from "react";

const AboutImageDialog = dynamic(() => import("./AboutImageDialog"));

export function AboutImageViewer({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="relative">
        {children}
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Enlarge About workflow image"
          aria-haspopup="dialog"
          className="absolute inset-0 cursor-zoom-in rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent lg:rounded-3xl"
        />
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="View About workflow details"
          aria-haspopup="dialog"
          className="absolute bottom-4 left-4 z-10 min-h-11 rounded-[var(--radius-control)] border border-ink-line bg-paper px-4 py-2 text-sm font-semibold text-text-dark shadow-lg hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:bottom-6 sm:left-6"
        >
          View details
        </button>
      </div>
      {open ? <AboutImageDialog onClose={() => setOpen(false)} /> : null}
    </>
  );
}
