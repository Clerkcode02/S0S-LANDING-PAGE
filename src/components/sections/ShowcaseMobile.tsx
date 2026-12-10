"use client";

import type { Screenshot } from "@/config/screenshots";
import { PhoneFrame } from "@/components/device/PhoneFrame";
import { MobileStepCarousel } from "@/components/ui/MobileStepCarousel";

export function ShowcaseMobile({ items }: { items: readonly Screenshot[] }) {
  return (
    <div className="mt-16 lg:hidden">
      <MobileStepCarousel
        items={items}
        label="SOS: COMMUNITY APP screenshot gallery"
        stepPrefix="Screen"
        renderItem={(shot) => (
          <div className="mx-auto w-[220px] select-none py-2 [&_img]:[-webkit-user-drag:none]">
            <PhoneFrame screenshot={shot} slot={shot.slots[0]} sizes="200px" />
          </div>
        )}
      />
    </div>
  );
}
