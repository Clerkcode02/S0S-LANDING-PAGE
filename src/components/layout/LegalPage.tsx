import type { ReactNode } from "react";
import Link from "next/link";
import { Container } from "@/components/ui/Container";

interface LegalPageProps {
  title: string;
  introduction: string;
  sections: { title: string; content: ReactNode }[];
}

export function LegalPage({ title, introduction, sections }: LegalPageProps) {
  return (
    <Container className="py-16 sm:py-24">
      <article className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm text-muted-light underline underline-offset-4 hover:text-text-dark">
          Back to Home
        </Link>
        <p className="mt-10 text-xs font-semibold uppercase tracking-widest text-muted-light">Legal</p>
        <h1 className="mt-4 text-[length:var(--text-h2)]">{title}</h1>
        <p className="mt-6 text-lg leading-relaxed text-muted-light">{introduction}</p>
        <div className="mt-12 space-y-8 border-t border-paper-line pt-10">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="text-2xl">{section.title}</h2>
              <div className="mt-3 leading-relaxed text-muted-light">{section.content}</div>
            </section>
          ))}
        </div>
      </article>
    </Container>
  );
}
