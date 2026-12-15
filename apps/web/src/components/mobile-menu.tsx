"use client";

import { useEffect, useRef } from "react";

// 좁은 화면의 상단 메뉴. 항목을 누르거나 바깥을 누르거나 Esc를 누르면 닫힌다.
export function MobileMenu({ items }: { items: readonly (readonly [string, string])[] }) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const close = () => ref.current?.removeAttribute("open");
    const onDown = (e: PointerEvent) => {
      if (ref.current?.open && !ref.current.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <details ref={ref} className="group relative md:hidden">
      <summary className="grid size-10 cursor-pointer list-none place-items-center rounded-full transition-colors duration-150 hover:bg-ink/5 [&::-webkit-details-marker]:hidden">
        <span className="sr-only">메뉴</span>
        <span aria-hidden className="flex w-4.5 flex-col gap-1.5">
          <i className="h-px bg-ink transition-transform duration-200 group-open:translate-y-[3.5px] group-open:rotate-45" />
          <i className="h-px bg-ink transition-transform duration-200 group-open:-translate-y-[3.5px] group-open:-rotate-45" />
        </span>
      </summary>
      <nav className="absolute top-12 right-0 w-48 rounded-(--radius-inner) bg-surface p-2 shadow-(--shadow-window) ring-1 ring-line">
        {items.map(([href, label]) => (
          <a
            key={href}
            href={href}
            onClick={() => ref.current?.removeAttribute("open")}
            className="block rounded-[10px] px-3 py-2.5 text-body-s hover:bg-ink/5"
          >
            {label}
          </a>
        ))}
      </nav>
    </details>
  );
}
