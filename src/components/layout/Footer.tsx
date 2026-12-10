import { site } from "@/content/site";
import Link from "next/link";

// Static build-time value — avoids pulling the footer into dynamic rendering just for
// a copyright year. Bump manually (or wire up a build step) when it's worth the cost.
const COPYRIGHT_YEAR = 2026;

const footerNav = [
  { label: "About", href: "/#about" },
  { label: "Features", href: "/#features" },
  { label: "How to Register", href: "/#register" },
  { label: "Materials", href: "/#materials" },
  { label: "FAQs", href: "/#faq" },
  { label: "Book Demo", href: "/book-demo" },
];

export function Footer() {
  return (
    <footer className="bg-ink text-text-light">
      <div className="mx-auto w-full max-w-[1440px] px-[clamp(1.25rem,4vw,4rem)] py-16">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr_1fr]">
          <div>
            <p className="text-lg font-semibold">{site.name}</p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-dark">
              {site.brandStatement.replace(`${site.name} — `, "")}
            </p>
          </div>

          <nav aria-label="Footer">
            <h2 className="text-sm font-semibold uppercase tracking-[0.1em] text-muted-dark">
              Explore
            </h2>
            <ul className="mt-4 space-y-3">
              {footerNav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm text-text-light/90 hover:text-text-light">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-[0.1em] text-muted-dark">
              Contact
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-muted-dark">
              <li>
                Contact:{" "}
                {site.contact.email ? (
                  <a href={`mailto:${site.contact.email}`} className="text-text-light/90 hover:text-text-light">
                    {site.contact.email}
                  </a>
                ) : (
                  <span>admin@hyperion.com</span>
                )}
              </li>
            </ul>
          </div>
        </div>

        <p className="mt-12 max-w-[70ch] border-t border-ink-line pt-6 text-sm leading-relaxed text-muted-dark">
          {site.disclaimer.full}
        </p>

        <div className="mt-6 flex flex-col gap-4 text-xs text-muted-dark sm:flex-row sm:items-center sm:justify-between">
          <p>© {COPYRIGHT_YEAR} {site.name}. All rights reserved.</p>
          <nav aria-label="Legal" className="flex flex-wrap gap-x-6 gap-y-3">
            <Link href={site.legal.privacyUrl} className="rounded-sm py-2 hover:text-text-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
              Privacy Policy
            </Link>
            <Link href={site.legal.termsUrl} className="rounded-sm py-2 hover:text-text-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
              Terms of Service
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
