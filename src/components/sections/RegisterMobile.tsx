"use client";

import { byId } from "@/config/screenshots";
import { PhoneFrame } from "@/components/device/PhoneFrame";
import { MobileStepCarousel } from "@/components/ui/MobileStepCarousel";
import type { RegistrationStep } from "@/content/registration";

function RegisterMobileCard({
  step,
  index,
  active,
  total,
}: {
  step: RegistrationStep;
  index: number;
  active: boolean;
  total: number;
}) {
  const screenshot = byId(step.slot);

  return (
    <article
      className={`flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-paper-line bg-white p-5 sm:p-6 shadow-sm transition-all duration-300 ${
        active
          ? "border-accent-strong/40 shadow-[0_12px_36px_-10px_rgba(217,54,66,0.15)] ring-1 ring-accent-strong/20"
          : "opacity-75"
      }`}
    >
      <div>
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-strong">
          Step {index + 1} / {total}
        </span>
        <h3 className="mt-2 text-xl font-bold text-text-dark leading-snug">
          {step.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-light">
          {step.body}
        </p>
      </div>

      <div className="mt-6 flex flex-1 flex-col items-center justify-center">
        <div className="w-full max-w-[210px]">
          <PhoneFrame screenshot={screenshot} slot={step.slot} sizes="210px" />
        </div>
      </div>
    </article>
  );
}

export function RegisterMobile({
  steps,
}: {
  steps: readonly RegistrationStep[];
}) {
  return (
    <div className="mt-12 lg:hidden">
      <MobileStepCarousel
        items={steps}
        label="Registration steps"
        variant="light"
        getItemKicker={(step) => step.title}
        renderItem={(step, index, active) => (
          <RegisterMobileCard
            step={step}
            index={index}
            active={active}
            total={steps.length}
          />
        )}
      />
    </div>
  );
}
