import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { materialsSection } from "@/content/materials";
import { site } from "@/content/site";
import { MaterialsView } from "@/components/materials/MaterialsView";

export const metadata: Metadata = {
  title: "Video Tutorials & Materials",
  description:
    "Watch video tutorials for SOS: COMMUNITY APP, including the platform overview, Lost and Found feature walkthrough, and account registration guide.",
};

export default function MaterialsPage() {
  return (
    <div className="relative isolate overflow-x-clip bg-ink py-[clamp(4rem,8vw,8rem)] text-text-light">
      {/* Cinematic subtle glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[36rem] bg-[radial-gradient(circle_at_25%_10%,rgba(217,54,66,0.12),transparent_60%)]"
      />

      <Container>
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-muted-dark transition-colors hover:text-text-light"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </div>

        <div className="max-w-3xl">
          <Eyebrow className="text-muted-dark">{materialsSection.eyebrow}</Eyebrow>
          <h1 className="mt-4 text-[length:var(--text-h2)] text-text-light">
            {materialsSection.headline}
          </h1>
          <p className="mt-4 text-[length:var(--text-lead)] leading-relaxed text-muted-dark">
            {materialsSection.intro}
          </p>
        </div>

        <MaterialsView
          videos={materialsSection.videos}
          helperNotice={materialsSection.helperNotice}
        />

        <div className="mt-16 rounded-xl border border-ink-line bg-ink-raised p-6 text-sm text-muted-dark">
          <p className="font-semibold text-text-light">Need immediate emergency assistance?</p>
          <p className="mt-1 leading-relaxed">{site.disclaimer.full}</p>
        </div>
      </Container>
    </div>
  );
}
