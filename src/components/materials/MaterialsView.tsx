"use client";

import { useState } from "react";
import {
  CheckCircle2,
  LayoutGrid,
  MonitorPlay,
  Play,
  Sparkles,
} from "lucide-react";
import type { TutorialVideo } from "@/content/materials";
import { VideoPlayer } from "./VideoPlayer";

interface MaterialsViewProps {
  videos: TutorialVideo[];
  helperNotice: string;
}

export function MaterialsView({ videos, helperNotice }: MaterialsViewProps) {
  const [viewMode, setViewMode] = useState<"grid" | "theater">("theater");
  const [activeVideoId, setActiveVideoId] = useState<string>(videos[0]?.id ?? "");

  const activeVideo =
    videos.find((v) => v.id === activeVideoId) ?? videos[0] ?? null;

  return (
    <div className="mt-12 space-y-8">
      {/* Top Controls: Mode Switcher & In-Page Notice */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-ink-line pb-6">
        <div className="flex items-center gap-2 text-xs text-muted-dark">
          <Sparkles aria-hidden="true" size={16} className="text-accent" />
          <span>{helperNotice}</span>
        </div>

        {/* View Toggle */}
        <div
          role="radiogroup"
          aria-label="Video layout mode"
          className="inline-flex self-start rounded-lg border border-ink-line bg-ink-raised p-1 text-xs"
        >
          <button
            type="button"
            role="radio"
            aria-checked={viewMode === "theater"}
            onClick={() => setViewMode("theater")}
            className={`flex items-center gap-2 rounded-md px-3.5 py-1.5 font-medium transition-colors ${
              viewMode === "theater"
                ? "bg-accent text-white shadow-sm"
                : "text-muted-dark hover:text-text-light"
            }`}
          >
            <MonitorPlay size={15} aria-hidden="true" />
            <span>Cinema Theater</span>
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={viewMode === "grid"}
            onClick={() => setViewMode("grid")}
            className={`flex items-center gap-2 rounded-md px-3.5 py-1.5 font-medium transition-colors ${
              viewMode === "grid"
                ? "bg-accent text-white shadow-sm"
                : "text-muted-dark hover:text-text-light"
            }`}
          >
            <LayoutGrid size={15} aria-hidden="true" />
            <span>3-Video Grid</span>
          </button>
        </div>
      </div>

      {/* Mode 1: 3-Video Grid (All three videos have their own player and title) */}
      {viewMode === "grid" && (
        <div className="grid gap-8 lg:grid-cols-3">
          {videos.map((item, index) => (
            <article
              key={item.id}
              className="group flex flex-col justify-between rounded-[var(--radius-card)] border border-ink-line bg-ink-raised p-5 sm:p-6 transition-all duration-300 hover:border-accent/40 hover:shadow-[0_20px_40px_-20px_rgba(217,54,66,0.18)]"
            >
              <div>
                {/* Header: Tutorial Number & Badge */}
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-mono font-semibold tracking-wider text-accent uppercase">
                    Tutorial 0{index + 1}
                  </span>
                  <span className="rounded-full border border-ink-line bg-ink px-2.5 py-0.5 text-[0.7rem] font-medium text-muted-dark">
                    {item.badge}
                  </span>
                </div>

                {/* Title */}
                <h3 className="mt-3 text-xl font-bold tracking-tight text-text-light group-hover:text-white">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs font-medium text-muted-dark">
                  {item.subtitle}
                </p>

                {/* Video Player — Playable directly inside page */}
                <div className="mt-4">
                  <VideoPlayer urlOrId={item.videoId} title={item.title} />
                </div>

                {/* Description */}
                <p className="mt-4 text-sm leading-relaxed text-muted-dark">
                  {item.description}
                </p>

                {/* Key Points Covered */}
                <div className="mt-5 border-t border-ink-line pt-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-dark">
                    What you will learn:
                  </p>
                  <ul className="mt-2.5 space-y-2">
                    {item.keyPoints.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2 text-xs leading-relaxed text-muted-dark"
                      >
                        <CheckCircle2
                          size={14}
                          className="mt-0.5 shrink-0 text-accent"
                          aria-hidden="true"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Card Footer: Focus in Cinema Mode */}
              <div className="mt-6 border-t border-ink-line pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setActiveVideoId(item.id);
                    setViewMode("theater");
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-ink-line bg-ink py-2 text-xs font-medium text-text-light transition-colors hover:border-accent hover:text-white"
                >
                  <Play size={13} className="text-accent" aria-hidden="true" />
                  <span>Enlarge in Cinema View</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Mode 2: Cinema Theater View (Large featured player with tutorial playlist rail) */}
      {viewMode === "theater" && activeVideo && (
        <div className="space-y-8">
          <div className="overflow-hidden rounded-2xl border border-ink-line bg-ink-raised p-6 sm:p-8">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
              {/* Left / Top: Large Cinema Player */}
              <div className="lg:col-span-8">
                <VideoPlayer
                  key={activeVideo.id}
                  urlOrId={activeVideo.videoId}
                  title={activeVideo.title}
                  autoPlay={false}
                  className="w-full rounded-xl"
                />

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <span className="rounded-full bg-accent/20 px-3 py-1 font-mono text-xs font-semibold text-accent">
                    Tutorial 0{activeVideo.stepNumber}
                  </span>
                  <span className="rounded-full border border-ink-line bg-ink px-3 py-1 text-xs text-muted-dark">
                    {activeVideo.badge}
                  </span>
                </div>

                <h3 className="mt-3 text-2xl font-bold tracking-tight text-text-light sm:text-3xl">
                  {activeVideo.title}
                </h3>
                <p className="mt-1 text-sm font-medium text-accent">
                  {activeVideo.subtitle}
                </p>
                <p className="mt-4 text-base leading-relaxed text-muted-dark">
                  {activeVideo.description}
                </p>
              </div>

              {/* Right / Side: Playlist Selector & Key Topics */}
              <div className="lg:col-span-4 space-y-6">
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-dark">
                    Select Tutorial
                  </h4>
                  <div
                    role="tablist"
                    aria-label="Tutorial playlist"
                    className="mt-3 flex flex-col gap-2.5"
                  >
                    {videos.map((vid, i) => {
                      const isSelected = vid.id === activeVideo.id;
                      return (
                        <button
                          key={vid.id}
                          type="button"
                          role="tab"
                          aria-selected={isSelected}
                          onClick={() => setActiveVideoId(vid.id)}
                          className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all ${
                            isSelected
                              ? "border-accent bg-accent/10 shadow-sm"
                              : "border-ink-line bg-ink hover:border-ink-line/80 hover:bg-ink-raised"
                          }`}
                        >
                          <span
                            className={`flex size-6 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold ${
                              isSelected
                                ? "bg-accent text-white"
                                : "bg-ink-line text-muted-dark"
                            }`}
                          >
                            {i + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-sm font-semibold truncate ${
                                isSelected ? "text-white" : "text-text-light"
                              }`}
                            >
                              {vid.title}
                            </p>
                            <p className="mt-0.5 text-xs text-muted-dark truncate">
                              {vid.subtitle}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Topics in Active Video */}
                <div className="rounded-xl border border-ink-line bg-ink p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-dark">
                    Key Highlights
                  </p>
                  <ul className="mt-3 space-y-2">
                    {activeVideo.keyPoints.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2 text-xs leading-relaxed text-muted-dark"
                      >
                        <CheckCircle2
                          size={14}
                          className="mt-0.5 shrink-0 text-accent"
                          aria-hidden="true"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
