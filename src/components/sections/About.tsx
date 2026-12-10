import Image from "next/image";
import { about } from "@/content/sections";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/motion/Reveal";
import { AboutImageViewer } from "@/components/sections/AboutImageViewer";

/**
 * About — light editorial introduction paired with a single, unified workflow
 * graphic and atmospheric light operations center background.
 */
export function About() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative isolate overflow-x-clip bg-paper py-[clamp(4.5rem,8vw,8rem)] text-text-dark"
    >
      {/* Light operations center supporting background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <Image
          src="/images/about-operations-background.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-center opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-paper/95 via-paper/75 to-paper/30" />
      </div>

      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8 xl:gap-14">
          {/* Left Column: Editorial text */}
          <Reveal className="lg:col-span-5">
            <Eyebrow className="text-muted-light">{about.eyebrow}</Eyebrow>
            <h2
              id="about-heading"
              className="mt-4 max-w-xl text-[length:var(--text-h2)] text-text-dark"
            >
              {about.headline}
            </h2>
            <p className="mt-6 max-w-lg text-[length:var(--text-lead)] leading-relaxed text-muted-light">
              {about.body}
            </p>
          </Reveal>

          {/* Right Column: Flow graphic with 1:1 proportioned taller height */}
          <Reveal delayMs={100} className="lg:col-span-7">
            <AboutImageViewer>
              <figure className="relative isolate w-full overflow-hidden rounded-2xl lg:rounded-3xl border border-ink-line bg-[#16171c] shadow-2xl">
                <Image
                  src="/images/response-system/one-coordinated-square.webp"
                  alt="One coordinated flow: Citizen reporting, operations center coordination, and responder dispatch"
                  width={2048}
                  height={2048}
                  sizes="(min-width: 1440px) 720px, (min-width: 1024px) 54vw, 100vw"
                  className="block h-auto w-full object-cover"
                />
                <figcaption className="sr-only">
                  Citizen to operations center to responder workflow: SOS Community App connects citizens, operations centers, and responders in one coordinated flow.
                </figcaption>
              </figure>
            </AboutImageViewer>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
