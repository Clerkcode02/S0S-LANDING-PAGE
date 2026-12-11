"use client";

import { type MouseEvent, useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { site } from "@/content/site";
import { Button } from "@/components/ui/Button";

/**
 * Sticky, minimal glass nav bar with an accessible mobile menu. See
 * .claude/skills/responsive-accessibility/SKILL.md ("Navigation") for the
 * focus/Esc/close-on-click rules this implements.
 */
export function Nav() {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement | null>(null);
  const firstLinkRef = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => {
    if (open) firstLinkRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  function handleNavClick(
    e: MouseEvent<HTMLAnchorElement>,
    href: string,
    closeMobileMenu = false,
  ) {
    if (closeMobileMenu) setOpen(false);
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

    const hashIndex = href.indexOf("#");
    if (hashIndex === -1) return;

    const targetPath = href.slice(0, hashIndex) || "/";
    const hash = href.slice(hashIndex + 1);
    if (!hash || window.location.pathname !== targetPath) return;

    const target = document.getElementById(hash);
    if (!target) return;

    e.preventDefault();
    target.scrollIntoView({ behavior: "instant", block: "start" });

    if (window.location.hash !== `#${hash}`) {
      window.history.pushState(null, "", href);
    }
  }

  return (
    <header className="sticky top-0 z-50 h-[var(--nav-h)] border-b border-white/10 bg-ink/80 backdrop-blur-md">
      <div className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-between px-[clamp(1.25rem,4vw,4rem)]">
        <Link
          href="/#top"
          onClick={(e) => handleNavClick(e, "/#top", true)}
          aria-label="Hyperion Core OPC — Home"
          className="flex shrink-0 items-center gap-2 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          {/* Viewports reuse the original lettering and icon without changing the
              source artwork. White keeps both legible against the dark header.
              Preserve data-nav-brand as the intro splash's landing target. */}
          <svg
            aria-hidden="true"
            viewBox="22 89 162 144"
            className="size-8 shrink-0 brightness-0 invert sm:size-9"
          >
            <image href="/brand/hyperion-logo.webp" width="600" height="300" />
          </svg>
          <svg
            data-nav-brand
            aria-hidden="true"
            viewBox="183 89 397 152"
            className="h-[44px] w-[115px] brightness-0 invert sm:h-[49px] sm:w-[128px]"
          >
            <image href="/brand/hyperion-logo.webp" width="600" height="300" />
          </svg>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex">
          <ul className="flex items-center gap-8">
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className="text-sm font-medium text-text-light/90 transition-colors hover:text-text-light"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <Button href={site.bookDemoCta.href} variant="primary" showArrow={false} className="min-h-10 px-5 text-sm">
            {site.bookDemoCta.label}
          </Button>
        </nav>

        <button
          ref={toggleRef}
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
            className="focus-ring-on-accent flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] text-text-light lg:hidden"
        >
          {open ? <X aria-hidden="true" size={24} /> : <Menu aria-hidden="true" size={24} />}
        </button>
      </div>

      <div
        id="mobile-menu"
        role="region"
        aria-label="Mobile navigation"
        hidden={!open}
        className="border-t border-white/10 bg-ink px-[clamp(1.25rem,4vw,4rem)] py-6 lg:hidden"
      >
        <ul className="flex flex-col gap-1">
          {site.nav.map((item, i) => (
            <li key={item.href}>
              <Link
                ref={i === 0 ? firstLinkRef : undefined}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href, true)}
                className="block min-h-11 py-2.5 text-base font-medium text-text-light"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <Button
          href={site.bookDemoCta.href}
          variant="primary"
          showArrow={false}
          className="mt-4 w-full"
          onClick={() => setOpen(false)}
        >
          {site.bookDemoCta.label}
        </Button>
      </div>
    </header>
  );
}
