"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { useState } from "react";
import { Reveal } from "@/components/motion/Reveal";
import type { SustainableDevelopmentGoal } from "@/content/sdgs";

const GoalDetails = dynamic(() => import("./GoalDetails"));

export function SdgCards({ goals }: { goals: readonly SustainableDevelopmentGoal[] }) {
  const [selectedGoal, setSelectedGoal] = useState<SustainableDevelopmentGoal | null>(null);
  return (
    <>
      <div className="mt-16 grid items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {goals.map((goal, index) => (
          <Reveal
            key={goal.number}
            delayMs={Math.min(index, 4) * 60}
            className="h-full"
          >
            <article className="hover-lift group flex h-full flex-col rounded-[var(--radius-card)] border border-ink-line bg-ink-raised p-5 hover:border-muted-dark sm:p-6">
              <button
                type="button"
                onClick={() => setSelectedGoal(goal)}
                aria-label={`Enlarge SDG ${goal.number}: ${goal.title}`}
                aria-haspopup="dialog"
                className="self-start cursor-zoom-in rounded-[var(--radius-control)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
              >
                <Image
                  src={goal.icon}
                  alt={`United Nations Sustainable Development Goal ${goal.number}: ${goal.title}`}
                  width={1500}
                  height={1500}
                  sizes="(min-width: 640px) 112px, 96px"
                  className="size-24 rounded-[var(--radius-control)] sm:size-28"
                />
              </button>

              <div className="mt-6 border-t border-ink-line pt-5">
                <p className="text-xs font-semibold tracking-[0.16em] text-accent uppercase">
                  SDG {goal.number}
                </p>
                <h3 className="mt-2 text-xl leading-tight text-text-light sm:text-2xl">
                  {goal.title}
                </h3>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-muted-dark">
                {goal.description}
              </p>
              <div className="mt-auto pt-5">
                <button
                  type="button"
                  onClick={() => setSelectedGoal(goal)}
                  aria-label={`View details for SDG ${goal.number}: ${goal.title}`}
                  aria-haspopup="dialog"
                  className="min-h-11 rounded-[var(--radius-control)] border border-ink-line px-4 py-2 text-sm font-semibold text-text-light hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                >
                  View details
                </button>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
      {selectedGoal ? <GoalDetails goal={selectedGoal} onClose={() => setSelectedGoal(null)} /> : null}
    </>
  );
}
