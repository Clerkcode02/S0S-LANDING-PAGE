import { materialsSection } from "@/content/materials";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/motion/Reveal";
import { MaterialsView } from "@/components/materials/MaterialsView";

/**
 * Materials Module — cinematic dark section showcasing the 3 core video tutorials:
 * 1. SOS: Community App
 * 2. Lost and Found Feature
 * 3. How to Pre-Register and Register
 *
 * Videos are embedded directly into the page via YouTube nocookie player
 * with no external redirection.
 */
export function Materials() {
  return (
    <section
      id="materials"
      aria-labelledby="materials-heading"
      className="relative isolate overflow-x-clip border-t border-ink-line bg-ink py-[clamp(5rem,10vw,10rem)] text-text-light"
    >
      {/* Restrained cinematic lighting accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-96 bg-[radial-gradient(circle_at_50%_0%,rgba(217,54,66,0.1),transparent_70%)]"
      />

      <Container>
        <Reveal>
          <Eyebrow className="text-muted-dark">{materialsSection.eyebrow}</Eyebrow>
          <div className="mt-4 flex flex-wrap items-baseline justify-between gap-4">
            <h2
              id="materials-heading"
              className="max-w-3xl text-[length:var(--text-h2)] text-text-light"
            >
              {materialsSection.headline}
            </h2>
          </div>
          <p className="mt-4 max-w-2xl text-[length:var(--text-lead)] leading-relaxed text-muted-dark">
            {materialsSection.intro}
          </p>
        </Reveal>

        <Reveal delayMs={100}>
          <MaterialsView
            videos={materialsSection.videos}
            helperNotice={materialsSection.helperNotice}
          />
        </Reveal>
      </Container>
    </section>
  );
}
