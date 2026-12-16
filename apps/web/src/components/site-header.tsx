"use client";

import { ButtonLink } from "@the-besir/ui/button";
import { useEffect, useRef } from "react";
import { MobileMenu } from "./mobile-menu";

// 상단 바. 지금 바로 아래에 있는 섹션의 톤을 따라간다 (블랙 섹션 위에서는 블랙).
export function SiteHeader({
  items,
  contactHref,
  initialTone,
}: {
  items: readonly (readonly [string, string])[];
  contactHref: string;
  initialTone: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const update = () => {
      const el = ref.current;
      if (!el) return;
      for (const s of document.querySelectorAll<HTMLElement>("[data-sec]")) {
        const r = s.getBoundingClientRect();
        if (r.top <= 32 && r.bottom > 32) {
          el.dataset.tone = s.dataset.tone;
          return;
        }
      }
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("tonechange", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("tonechange", update);
    };
  }, []);

  return (
    <header
      ref={ref}
      data-tone={initialTone}
      className="sticky top-0 z-20 -mb-16 border-b border-line bg-page/85 backdrop-blur-md transition-colors duration-300"
    >
      <div className="flex h-16 w-full items-center justify-between px-5 sm:px-8 lg:px-12">
        <a href="#" className="text-title-s font-semibold tracking-tight">
          더비서
        </a>
        <nav className="hidden gap-8 text-body-xs text-ink-2 md:flex">
          {items.map(([href, label]) => (
            <a key={href} href={href} className="transition-colors duration-150 hover:text-ink">
              {label}
            </a>
          ))}
        </nav>
        <div className={`flex items-center gap-2 ${contactHref ? "" : "md:hidden"}`}>
          {contactHref && (
            <ButtonLink href={contactHref} size="md">
              도입 상담
            </ButtonLink>
          )}
          <MobileMenu items={items} />
        </div>
      </div>
    </header>
  );
}
